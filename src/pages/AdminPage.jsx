import AdminUpload from "../components/AdminUpload";

export default function AdminPage({ pdfs, onUpload, onDelete }) {
  return (
    <div className="admin-wrapper">
      <div className="admin-hero">
        <h1>Admin Panel</h1>
        <p>Upload PDFs to make them available to students on the study page.</p>
      </div>
      <AdminUpload pdfs={pdfs} onUpload={onUpload} onDelete={onDelete} />
    </div>
  );
}
