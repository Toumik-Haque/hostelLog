import { useState, useRef, useEffect } from 'react'

export default function PhotoCropModal({ file, onCancel, onConfirm, uploading = false }) {
  const [imageUrl, setImageUrl] = useState('')
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 })
  const [zoom, setZoom] = useState(1)
  const [flipX, setFlipX] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 })
  const imgRef = useRef(null)

  const CROP_BOX = 260

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setImageUrl(url)
    setZoom(1)
    setFlipX(false)
    setOffset({ x: 0, y: 0 })
    return () => URL.revokeObjectURL(url)
  }, [file])

  if (!file) return null

  const getBaseScale = () => {
    if (!imgSize.width || !imgSize.height) return 1
    return Math.max(CROP_BOX / imgSize.width, CROP_BOX / imgSize.height)
  }

  const clampOffset = (nx, ny, nextZoom = zoom) => {
    const scale = getBaseScale() * nextZoom
    const dispW = imgSize.width * scale
    const dispH = imgSize.height * scale
    const maxX = Math.max(0, (dispW - CROP_BOX) / 2)
    const maxY = Math.max(0, (dispH - CROP_BOX) / 2)
    return {
      x: Math.min(maxX, Math.max(-maxX, nx)),
      y: Math.min(maxY, Math.max(-maxY, ny))
    }
  }

  const handlePointerDown = (e) => {
    e.preventDefault()
    setDragging(true)
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y
    }
  }

  const handlePointerMove = (e) => {
    if (!dragging) return
    const dx = e.clientX - dragStart.current.x
    const dy = e.clientY - dragStart.current.y
    setOffset(clampOffset(dragStart.current.ox + dx, dragStart.current.oy + dy))
  }

  const handlePointerUp = () => setDragging(false)

  const handleZoomChange = (val) => {
    const nextZoom = Number(val)
    setZoom(nextZoom)
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom))
  }

  const handleSave = () => {
    const img = imgRef.current
    if (!img || !imgSize.width) return

    const OUTPUT_SIZE = 512
    const canvas = document.createElement('canvas')
    canvas.width = OUTPUT_SIZE
    canvas.height = OUTPUT_SIZE
    const ctx = canvas.getContext('2d')

    const scale = getBaseScale() * zoom
    const dispW = imgSize.width * scale
    const dispH = imgSize.height * scale
    const ratio = OUTPUT_SIZE / CROP_BOX

    const drawX = (CROP_BOX / 2 - dispW / 2 + offset.x) * ratio
    const drawY = (CROP_BOX / 2 - dispH / 2 + offset.y) * ratio
    const drawW = dispW * ratio
    const drawH = dispH * ratio

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
    ctx.save()
    if (flipX) {
      ctx.translate(OUTPUT_SIZE, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH)
    ctx.restore()

    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const croppedFile = new File([blob], `profile_${Date.now()}.jpg`, { type: 'image/jpeg' })
        onConfirm(croppedFile)
      },
      'image/jpeg',
      0.92
    )
  }

  const scale = getBaseScale() * zoom

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(18, 12, 36, 0.65)', zIndex: 1080 }}
      onClick={onCancel}
    >
      <div
        className="card hl-card p-3 p-sm-4 w-100"
        style={{ maxWidth: '380px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h6 className="fw-bold mb-0" style={{ color: '#1e1b2e' }}>Set Profile Photo</h6>
            <small className="text-muted">1:1 square &bull; Drag to adjust</small>
          </div>
          <button type="button" className="btn-close" onClick={onCancel} disabled={uploading} />
        </div>

        <div className="d-flex justify-content-center mb-3">
          <div
            className="position-relative overflow-hidden rounded-circle border"
            style={{
              width: `${CROP_BOX}px`,
              height: `${CROP_BOX}px`,
              backgroundColor: '#f3f0fa',
              cursor: dragging ? 'grabbing' : 'grab',
              touchAction: 'none',
              borderColor: 'rgba(140, 82, 255, 0.35)'
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            {imageUrl && (
              <img
                ref={imgRef}
                src={imageUrl}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) =>
                  setImgSize({
                    width: e.currentTarget.naturalWidth,
                    height: e.currentTarget.naturalHeight
                  })
                }
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: imgSize.width ? `${imgSize.width * scale}px` : 'auto',
                  height: imgSize.height ? `${imgSize.height * scale}px` : 'auto',
                  maxWidth: 'none',
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scaleX(${flipX ? -1 : 1})`,
                  userSelect: 'none',
                  pointerEvents: 'none'
                }}
              />
            )}
          </div>
        </div>

        <div className="d-flex align-items-end gap-3 mb-3">
          <div className="flex-grow-1">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <small className="text-muted fw-semibold">Zoom</small>
              <small className="color-official fw-semibold">{zoom.toFixed(1)}x</small>
            </div>
            <input
              type="range"
              className="form-range"
              min="1"
              max="6"
              step="0.05"
              value={zoom}
              onChange={(e) => handleZoomChange(e.target.value)}
              disabled={uploading}
            />
          </div>
          <div className="flex-shrink-0 text-center">
            <small className="text-muted fw-semibold d-block mb-1">Mirror</small>
            <button
              type="button"
              className={`btn btn-sm p-2 rounded-3 border d-inline-flex align-items-center justify-content-center ${flipX ? 'bg-official border-0' : 'btn-light text-secondary'}`}
              title="Mirror image"
              aria-label="Mirror image"
              disabled={uploading}
              onClick={() => setFlipX((f) => !f)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v18" />
                <path d="M16 7l5 5-5 5V7z" fill="currentColor" />
                <path d="M8 7l-5 5 5 5V7z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-light border flex-fill rounded-3 fw-semibold"
            onClick={onCancel}
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn bg-official flex-fill rounded-3 fw-semibold"
            onClick={handleSave}
            disabled={uploading || !imgSize.width}
          >
            {uploading ? 'Uploading...' : 'Save Photo'}
          </button>
        </div>
      </div>
    </div>
  )
}
