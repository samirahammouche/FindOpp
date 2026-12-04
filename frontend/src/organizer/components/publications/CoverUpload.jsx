import Icon from "../ui/Icon";

/** Cover image: thumbnail + file name. `previewUrl` = the chosen file, or the image already saved. */
export default function CoverUpload({ id, previewUrl, file, hasSaved, error, onPick }) {
  return (
    <label className="upload" htmlFor={id}>
      <span className="upload__thumb" style={previewUrl ? { backgroundImage: `url('${previewUrl}')` } : undefined}>
        {!previewUrl && <Icon name="image" size={26} />}
      </span>
      <span>
        <strong>{file ? file.name : hasSaved ? "Current image" : "Choose an image"}</strong>
        <small className="muted">JPG, PNG or WEBP</small>
        <span className="link">{hasSaved || file ? "Replace image" : "Upload"}</span>
      </span>
      <input type="file" id={id} accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => onPick(e.target.files[0] || null)} />
      {error && <small className="field__error">{error}</small>}
    </label>
  );
}
