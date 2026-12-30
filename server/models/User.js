import mongoose from "mongoose"
import { hidePassword } from "../utils/hidePassword.js"

const userSchema = new mongoose.Schema(
    {
        name: String,

        rollNo: {
            type: String,
            required: true,
            unique: true
        },

        email: {
            type: String,
            required: true,
            unique: true
        },

        mobile: String,

        department: String,

        passoutYear: Number,

        roomNo: String,

        foodPreference: String,

        dontEat: [String],

        bloodGroup: String,

        password: String,

        hostelId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Hostel',
            default: null
        },

        hostelLogId: {
            type: String,
            default: null
        },

        registered: {
            type: Boolean,
            default: true
        },

        isManager: {
            type: Boolean,
            default: false
        },

        status: {
            type: String,
            enum: ['inactive', 'active', 'declined'],
            default: 'inactive'
        },

        hostelStatus: {
            type: String,
            default: 'OUT'
        },

        lastStatusChange: {
            type: Date,
            default: null
        },

        prevLastStatusChange: {
            type: Date,
            default: null
        },

        lastUpdatedBy: {
            type: String,
            default: null
        },

        scheduledAttendances: [
            {
                status: { type: String, enum: ['IN', 'OUT'], required: true },
                scheduledAt: { type: Date, required: true },
                createdAt: { type: Date, default: Date.now }
            }
        ],

        attendanceHistory: [
            {
                status: { type: String, enum: ['IN', 'OUT'], required: true },
                updatedAt: { type: Date, default: Date.now },
                updatedBy: { type: String, default: 'me' }
            }
        ],

        profilePhoto: {
            type: String,
            default: ''
        },

        profilePhotoId: {
            type: String,
            default: ''
        }

    },
    {
        timestamps: true, toJSON: hidePassword
    }
)

export default mongoose.model(
    'User',
    userSchema
)