import { useState } from 'react';
import { FileText, PlayCircle, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';

export default function TeacherMaterialsPage() {
  const { user } = useAuth();
  const { courses, addCourseMaterial } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);
  const [courseId, setCourseId] = useState(myCourses[0]?.id || courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('PDF');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!courseId || submitting) return;
    if (!selectedFile) {
      toast.error('Please select a file before publishing.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be 10 MB or less.');
      return;
    }

    setSubmitting(true);
    try {
      await addCourseMaterial(courseId, {
        title: title.trim(),
        type,
        size: type === 'Video' ? undefined : `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`,
        duration: type === 'Video' ? '35:00' : undefined,
        description: `${description.trim()} (${selectedFile.name})`,
      });

      toast.success('Study material uploaded and published to students!');
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      e.target.reset();
    } catch (err) {
      toast.error(err.message || 'Failed to upload material.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCourse = courses.find((c) => c.id === courseId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Upload Study Materials</h1>
        <p className="mt-1 text-sm text-slate-500">
          Share lecture notes, PDF handouts, and recorded lectures with enrolled students
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleUpload}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="font-heading text-base font-bold text-slate-900">New Resource</h2>

          <div>
            <label htmlFor="mat-course" className="mb-1 block text-xs font-semibold text-slate-700">
              Select Course
            </label>
            <select
              id="mat-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {myCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mat-title" className="mb-1 block text-xs font-semibold text-slate-700">
              Material Title
            </label>
            <input
              id="mat-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Week 7: Dijkstra's Shortest Path"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="mat-type" className="mb-1 block text-xs font-semibold text-slate-700">
              Resource Type
            </label>
            <select
              id="mat-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            >
              <option value="PDF">PDF Handout</option>
              <option value="Notes">Lecture Notes</option>
              <option value="Video">Video Lecture</option>
            </select>
          </div>

          <div>
            <label htmlFor="mat-file" className="mb-1 block text-xs font-semibold text-slate-700">
              Select Resource File
            </label>
            <input
              id="mat-file"
              type="file"
              required
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.mp4"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-300 p-2 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-800"
            />
          </div>

          <div>
            <label htmlFor="mat-desc" className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="mat-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of what this resource covers..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Upload className="h-4 w-4" /> {submitting ? 'Publishing...' : 'Publish Material'}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-2">
          <h2 className="font-heading text-base font-bold text-slate-900">
            Published Materials — {selectedCourse?.code}
          </h2>
          <div className="space-y-3">
            {(selectedCourse?.materials || []).map((mat) => (
              <div
                key={mat.id}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  {mat.type === 'Video' ? <PlayCircle className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{mat.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{mat.description}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {mat.type} • {mat.size || mat.duration} • Uploaded {mat.uploadedAt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
