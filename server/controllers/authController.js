import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import ApprovedStudent from "../models/ApprovedStudent.js"
import { buildEmailHtml } from "../utils/emailTemplate.js"

// Temporary OTP store (for now)
export const otpStore = {}

export const sendOtp = async (req, res) => {
  try {
    const { rollNo, email } = req.body

    // 1. Check approved student
    const student = await ApprovedStudent.findOne({
      rollNo,
      email
    })

    if (!student) {
      return res.status(400).json({
        message: 'Roll number and email do not match approved list'
      })
    }

    if (student.registered) {
      return res.status(400).json({
        message: 'Student already registered'
      })
    }

    // 2. Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000)

    // 3. Store OTP temporarily
    otpStore[email] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000 // 5 min
    }

    // 4. Create email transporter
    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": process.env.BREVO_API_KEY,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          sender: {
            name: "hostelLog",
            email: "hostellog.agemc@gmail.com"
          },
          to: [
            {
              email: email
            }
          ],
          subject: "OTP for hostelLog Account Verification",
          htmlContent: buildEmailHtml({
            title: "Account Verification",
            preheader: `Your hostelLog verification OTP is ${otp}`,
            bodyHtml: `
              <p style="margin:0 0 12px;">Hello,</p>
              <p style="margin:0 0 16px;">Thank you for registering with <strong>hostelLog</strong>. Use the OTP below to verify your account (valid for <strong>5 minutes</strong>):</p>
              <div style="margin:18px 0;padding:14px 20px;background-color:#f6f3fe;border:1px dashed #8c52ff;border-radius:10px;text-align:center;">
                <span style="font-size:26px;font-weight:800;letter-spacing:6px;color:#210064;">${otp}</span>
              </div>
              <p style="margin:0;font-size:13px;color:#6b7280;">For security reasons, please do not share this OTP with anyone.</p>
            `
          })
        })
      }
    );

    const data = await response.json();

    console.log(data);


    res.json({
      message: 'OTP sent successfully'
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

export const verifyOtp = async (req, res) => {
  try {

    const { email, otp } = req.body

    const record = otpStore[email]

    // 1. Check if OTP exists
    if (!record) {
      return res.status(400).json({
        message: 'OTP not found or expired'
      })
    }

    // 2. Check expiry
    if (Date.now() > record.expiresAt) {
      delete otpStore[email]

      return res.status(400).json({
        message: 'OTP expired'
      })
    }

    // 3. Check OTP match
    if (Number(otp) !== record.otp) {
      return res.status(400).json({
        message: 'Invalid OTP'
      })
    }

    // 4. Success → delete OTP
    delete otpStore[email]

    return res.json({
      message: 'OTP verified successfully'
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

export const completeRegistration = async (req, res) => {
  try {

    const {
      rollNo,
      email,
      mobile,
      department,
      roomNo,
      foodPreference,
      dontEat,
      bloodGroup,
      password
    } = req.body

    // 1. Check approved student
    const approved =
      await ApprovedStudent.findOne({
        rollNo,
        email
      })

    if (!approved) {
      return res.status(400).json({
        message: 'Student not approved'
      })
    }

    // 2. Check if already registered
    const existingUser =
      await User.findOne({ rollNo })

    if (existingUser) {
      return res.status(400).json({
        message: 'User already registered'
      })
    }

    // 3. Hash password
    const hashedPassword =
      await bcrypt.hash(password, 10)

    // 4. Create user
    const user = await User.create({
      name: approved.name,
      rollNo,
      email,
      mobile,
      department,
      roomNo,
      foodPreference,
      dontEat,
      bloodGroup,
      password: hashedPassword,
      hostelStatus: 'OUT'
    })

    // 5. Update approved student
    approved.registered = true
    await approved.save()

    res.status(201).json({
      message: 'Registration successful',
      user
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

export const loginUser = async (req, res) => {
  try {

    const { rollNo, password } = req.body

    // 1. Find user
    const user = await User.findOne({
      rollNo
    })

    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      })
    }

    // 2. Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: 'Invalid credentials'
      })
    }

    // 3. Generate token
    const token = jwt.sign(
      {
        id: user._id,
        rollNo: user.rollNo
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d'
      }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        rollNo: user.rollNo,
        department: user.department,
        roomNo: user.roomNo,
        hostelStatus: user.hostelStatus
      }
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

export const changePassword = async (
  req,
  res
) => {
  try {

    const {
      oldPassword,
      newPassword,
      confirmPassword
    } = req.body



    const user =
      await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const isMatch =
      await bcrypt.compare(
        oldPassword,
        user.password
      )

    if (!isMatch) {
      return res.status(400).json({
        message:
          'Current password is incorrect'
      })
    }

    const isSame = await bcrypt.compare(newPassword, user.password)

    if (isSame) {
      return res.status(400).json({
        message: "New password must be different from current password"
      })
    }

    if (
      newPassword !== confirmPassword
    ) {
      return res.status(400).json({
        message:
          'New password and confirm password do not match'
      })
    }

    user.password =
      await bcrypt.hash(
        newPassword,
        10
      )

    await user.save()

    res.json({
      message:
        'Password updated successfully'
    })

  } catch (error) {

    res.status(500).json({
      message: error.message
    })

  }
}

export const forgotPasswordSendOtp = async (
  req,
  res
) => {

  try {

    const { email } = req.body

    const user =
      await User.findOne({ email })

    if (!user) {
      return res.status(404).json({
        message: 'Email not found'
      })
    }

    const otp =
      Math.floor(
        100000 + Math.random() * 900000
      )

    otpStore[email] = {
      otp,
      expiresAt:
        Date.now() + 5 * 60 * 1000,
      verified: false
    }

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": process.env.BREVO_API_KEY,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          sender: {
            name: "hostelLog",
            email: "hostellog.agemc@gmail.com"
          },
          to: [
            {
              email: email
            }
          ],
          subject: "hostelLog Password Reset OTP",
          htmlContent: buildEmailHtml({
            title: "Password Reset",
            preheader: `Your hostelLog password reset OTP is ${otp}`,
            bodyHtml: `
              <p style="margin:0 0 12px;">Hello,</p>
              <p style="margin:0 0 16px;">We received a request to reset the password for your <strong>hostelLog</strong> account. Use the OTP below to continue (valid for <strong>5 minutes</strong>):</p>
              <div style="margin:18px 0;padding:14px 20px;background-color:#f6f3fe;border:1px dashed #8c52ff;border-radius:10px;text-align:center;">
                <span style="font-size:26px;font-weight:800;letter-spacing:6px;color:#210064;">${otp}</span>
              </div>
              <p style="margin:0;font-size:13px;color:#6b7280;">For security reasons, please do not share this OTP with anyone.</p>
            `,
            footerNote: "If you did not request a password reset, please ignore this email. Your account will remain secure."
          })
        })
      }
    );

    const data = await response.json();

    console.log(data);

    res.json({
      message:
        'OTP sent successfully'
    })

  } catch (error) {

    res.status(500).json({
      message: error.message
    })

  }

}

export const verifyForgotPasswordOtp = async (
  req,
  res
) => {

  try {

    const { email, otp } = req.body

    const record = otpStore[email]

    if (!record) {
      return res.status(400).json({
        message: 'OTP not found or expired'
      })
    }

    if (
      Date.now() > record.expiresAt
    ) {

      delete otpStore[email]

      return res.status(400).json({
        message: 'OTP expired'
      })

    }

    if (
      Number(otp) !== record.otp
    ) {
      return res.status(400).json({
        message: 'Invalid OTP'
      })
    }

    otpStore[email].verified = true

    return res.json({
      message: 'OTP verified successfully'
    })

  } catch (error) {

    res.status(500).json({
      message: error.message
    })

  }

}

export const resetPassword = async (
  req,
  res
) => {

  try {

    const {
      email,
      newPassword,
      confirmPassword
    } = req.body

    const record = otpStore[email]

    if (!record || !record.verified) {
      return res.status(400).json({
        message: 'OTP verification required'
      })
    }

    if (
      newPassword !==
      confirmPassword
    ) {
      return res.status(400).json({
        message:
          'Passwords do not match'
      })
    }

    const user =
      await User.findOne({ email })

    if (!user) {
      return res.status(404).json({
        message:
          'User not found'
      })
    }

    user.password =
      await bcrypt.hash(
        newPassword,
        10
      )

    await user.save()
    delete otpStore[email]

    res.json({
      message:
        'Password reset successful'
    })

  } catch (error) {

    res.status(500).json({
      message:
        error.message
    })

  }

}

