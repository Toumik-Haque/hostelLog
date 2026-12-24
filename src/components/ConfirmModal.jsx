export default function ConfirmModal({ show, title = 'Confirm Action', message, confirmText = 'Delete', confirmClass = 'btn-danger', onConfirm, onCancel }) {
  if (!show) return null

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }} onClick={onCancel}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-content hl-card p-4 text-center">
          <h5 className="fw-bold mb-2">{title}</h5>
          <p className="text-muted small mb-4">{message}</p>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-light border flex-grow-1 rounded-3 fw-semibold" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className={`btn ${confirmClass} flex-grow-1 rounded-3 fw-semibold`} onClick={onConfirm}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
