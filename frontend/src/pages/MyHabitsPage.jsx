import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, ListChecks } from 'lucide-react';
import { habitAPI, getLocalDateString } from '../services/api';
import HabitCard from '../components/HabitCard';
import HabitFormModal from '../components/HabitFormModal';
import Toast from '../components/Toast';

const CATEGORY_OPTIONS = [
  'All',
  'Study',
  'Reading',
  'Health',
  'Fitness',
  'Coding',
  'Mindfulness',
  'Productivity',
  'Other',
];

/**
 * My Habits Page
 * Displays all user habits with search/category/frequency filters,
 * plus Add, Edit, Delete, and Mark Completed actions.
 */
const MyHabitsPage = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [frequencyFilter, setFrequencyFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deletingHabit, setDeletingHabit] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadHabits = useCallback(async () => {
    try {
      const res = await habitAPI.getAll(getLocalDateString());
      setHabits(res.data.habits);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load habits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  const filteredHabits = useMemo(() => {
    return habits.filter((habit) => {
      const matchesSearch =
        habit.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (habit.description || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
      const matchesCategory =
        categoryFilter === 'All' || habit.category === categoryFilter;
      const matchesFreq =
        frequencyFilter === 'all' || habit.frequency === frequencyFilter;
      return matchesSearch && matchesCategory && matchesFreq;
    });
  }, [habits, searchTerm, categoryFilter, frequencyFilter]);

  const handleOpenAdd = () => {
    setEditingHabit(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (habit) => {
    setEditingHabit(habit);
    setModalOpen(true);
  };

  const handleSaveHabit = async (formData) => {
    if (editingHabit) {
      const res = await habitAPI.update(editingHabit._id, formData);
      showToast(res.data.message || 'Habit updated!');
    } else {
      const res = await habitAPI.create(formData);
      showToast(res.data.message || 'Habit created!');
    }
    await loadHabits();
  };

  const handleConfirmDelete = async () => {
    if (!deletingHabit) return;
    try {
      await habitAPI.remove(deletingHabit._id);
      showToast(`Deleted "${deletingHabit.title}".`);
      setDeletingHabit(null);
      await loadHabits();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Could not delete habit.',
        'error'
      );
    }
  };

  const handleToggle = async (habitId) => {
    try {
      setTogglingId(habitId);
      const res = await habitAPI.toggleCompletion(habitId, getLocalDateString());
      showToast(res.data.message);
      await loadHabits();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Could not update completion.',
        'error'
      );
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="container page-wrapper">
        <div className="loading-box">
          <div className="spinner" />
          <p>Loading your habits...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Habits</h1>
          <p className="page-subtitle">
            Create, organize, and check off all your personal habits.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleOpenAdd}
        >
          <Plus size={18} />
          Add New Habit
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Search & Filter Controls */}
      <div className="filters-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="form-control"
            placeholder="Search habits by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 160 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 150 }}
          value={frequencyFilter}
          onChange={(e) => setFrequencyFilter(e.target.value)}
          aria-label="Filter by frequency"
        >
          <option value="all">All Frequencies</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>

      {filteredHabits.length === 0 ? (
        <div className="card empty-state">
          <ListChecks size={42} style={{ margin: '0 auto', opacity: 0.5 }} />
          <h3>
            {habits.length === 0
              ? 'You have no habits yet'
              : 'No habits match your filters'}
          </h3>
          <p style={{ marginBottom: '1.1rem' }}>
            {habits.length === 0
              ? 'Start by adding habits like Studying, Reading books, or Drinking water.'
              : 'Try clearing your search box or selecting a different category.'}
          </p>
          {habits.length === 0 && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleOpenAdd}
            >
              <Plus size={17} />
              Add Your First Habit
            </button>
          )}
        </div>
      ) : (
        <div className="habits-grid">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit._id}
              habit={habit}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={setDeletingHabit}
              togglingId={togglingId}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <HabitFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveHabit}
        initialHabit={editingHabit}
      />

      {/* Delete Confirmation Modal */}
      {deletingHabit && (
        <div
          className="modal-overlay"
          onClick={() => setDeletingHabit(null)}
        >
          <div
            className="modal-content"
            style={{ maxWidth: 420 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: '0.6rem' }}>Delete Habit?</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.4rem' }}>
              Are you sure you want to delete{' '}
              <strong>&ldquo;{deletingHabit.title}&rdquo;</strong>? This will
              also remove its streak and completion history.
            </p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.7rem',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeletingHabit(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
              >
                Delete Habit
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};

export default MyHabitsPage;
