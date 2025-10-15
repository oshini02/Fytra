import React, { useEffect, useState } from 'react';
import { Save, Target, Activity, AlertTriangle, User, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const ProfileGoals = () => {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [isEmpty, setIsEmpty] = useState(false); // 👈 NEW

  // Local state with safe defaults for inputs
  const [formData, setFormData] = useState({
    personalInfo: {
      age: '',
      gender: 'female',
      height: '',
      weight: '',
      activityLevel: 'sedentary',
    },
    fitnessGoals: {
      goalType: 'weight_loss',
      targetWeight: '',
      timeline: '',
    },
  });

  const userId = state?.user?.userId;

  // Map UI <-> API activity values
  const activityToServer = (a) => {
    if (a === 'lightly_active') return 'light';
    if (a === 'moderately_active') return 'moderate';
    return a;
  };
  const activityFromServer = (a) => {
    if (a === 'light') return 'lightly_active';
    if (a === 'moderate') return 'moderately_active';
    return a || 'sedentary';
  };

  // Detect an "empty" profile coming from the API (brand-new user)
  const isServerProfileEmpty = (doc) =>
    (doc.age == null) &&
    (doc.heightCm == null) &&
    (doc.weightKg == null) &&
    (!doc.gender) &&
    (!doc.activityLevel) &&
    (!doc.goals || !doc.goals.primary);

  const fromServerDoc = (doc) => ({
    personalInfo: {
      age: doc.age ?? '',
      gender: doc.gender ?? 'female',
      height: doc.heightCm ?? '',
      weight: doc.weightKg ?? '',
      activityLevel: activityFromServer(doc.activityLevel),
    },
    fitnessGoals: {
      goalType: doc.goals?.primary ?? 'weight_loss',
      targetWeight: doc.goals?.targetWeightKg ?? '',
      timeline: doc.goals?.timelineDays ?? '',
    },
  });

  const toServerPayload = (fd) => ({
    age: fd.personalInfo.age === '' ? null : Number(fd.personalInfo.age),
    gender: fd.personalInfo.gender,
    heightCm: fd.personalInfo.height === '' ? null : Number(fd.personalInfo.height),
    weightKg: fd.personalInfo.weight === '' ? null : Number(fd.personalInfo.weight),
    activityLevel: activityToServer(fd.personalInfo.activityLevel),
    goals: {
      primary: fd.fitnessGoals.goalType,
      targetWeightKg: fd.fitnessGoals.targetWeight === '' ? null : Number(fd.fitnessGoals.targetWeight),
      timelineDays: fd.fitnessGoals.timeline === '' ? null : Number(fd.fitnessGoals.timeline),
    },
  });

  // Load profile
  useEffect(() => {
    const load = async () => {
      if (!userId) return;
      try {
        setLoading(true);
        setError('');
        const { data } = await api.get(`/profile/${userId}`);

        // mark empty vs existing
        setIsEmpty(isServerProfileEmpty(data)); 

        setFormData(fromServerDoc(data));

        // sync subset back into app state (optional)
        dispatch({
          type: 'SET_USER',
          payload: {
            ...state.user,
            personalInfo: {
              age: data.age ?? '',
              gender: data.gender ?? 'female',
              height: data.heightCm ?? '',
              weight: data.weightKg ?? '',
              activityLevel: activityFromServer(data.activityLevel),
            },
            fitnessGoals: {
              goalType: data.goals?.primary ?? 'weight_loss',
              targetWeight: data.goals?.targetWeightKg ?? '',
              timeline: data.goals?.timelineDays ?? '',
            },
          },
        });
      } catch (e) {
        setError(e.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleInputChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleSave = async () => {
    if (!userId) {
      alert('No user available.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      const payload = toServerPayload(formData);
      await api.post(`/profile/${userId}`, payload); // upsert

      dispatch({
        type: 'SET_USER',
        payload: {
          ...state.user,
          personalInfo: formData.personalInfo,
          fitnessGoals: formData.fitnessGoals,
        },
      });

      setIsEmpty(false); // once saved, not empty anymore
      alert('Profile updated successfully!');
    } catch (e) {
      setError(e.message || 'Failed to save profile');
      alert(`Error: ${e.message || 'Failed to save profile'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleAutoGenerate = () => {
    alert('Generating personalized meal plan based on your profile...');
    setTimeout(() => {
      alert('New meal plan generated! Check your Personalized Meal Plan tab.');
    }, 1200);
  };

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'goals', label: 'Fitness Goals', icon: Target },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profile &amp; Goals</h1>
            <p className="text-gray-600">
              {loading
                ? 'Loading profile…'
                : error
                ? `Error: ${error}`
                : isEmpty
                ? 'Welcome! Complete your profile & goals to unlock personalized plans.'
                : 'Manage your personal information and fitness objectives'}
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleAutoGenerate}
              className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              disabled={loading || saving}
            >
              <Activity className="h-4 w-4" />
              <span>Auto-Generate Plan</span>
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              disabled={loading || saving}
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving…' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Empty state banner (only when not loading and empty) */}
      {!loading && !error && isEmpty && (
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-start space-x-3">
          <div className="p-2 bg-white rounded-full border border-emerald-200">
            <Info className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="text-sm">
            <div className="font-semibold text-gray-900">Let’s set things up</div>
            <div className="text-gray-700">
              Fill in your age, height, weight, activity level, and a goal (e.g., weight loss).
              Then click <span className="font-medium">Save Changes</span>.
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'personal' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                  <input
                    type="number"
                    value={formData.personalInfo?.age || ''}
                    onChange={(e) =>
                      handleInputChange('personalInfo', 'age', e.target.value === '' ? '' : parseInt(e.target.value, 10))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <select
                    value={formData.personalInfo?.gender || 'female'}
                    onChange={(e) => handleInputChange('personalInfo', 'gender', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
                  <input
                    type="number"
                    value={formData.personalInfo?.height || ''}
                    onChange={(e) =>
                      handleInputChange('personalInfo', 'height', e.target.value === '' ? '' : parseInt(e.target.value, 10))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
                  <input
                    type="number"
                    value={formData.personalInfo?.weight || ''}
                    onChange={(e) =>
                      handleInputChange('personalInfo', 'weight', e.target.value === '' ? '' : parseInt(e.target.value, 10))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level</label>
                <select
                  value={formData.personalInfo?.activityLevel || 'sedentary'}
                  onChange={(e) => handleInputChange('personalInfo', 'activityLevel', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="sedentary">Sedentary (little or no exercise)</option>
                  <option value="lightly_active">Lightly active (1–3 days/week)</option>
                  <option value="moderately_active">Moderately active (3–5 days/week)</option>
                  <option value="very_active">Very active (6–7 days/week)</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'goals' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Fitness Goals</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Primary Goal</label>
                <div className="grid md:grid-cols-2 gap-3">
                  {[
                    { value: 'weight_loss', label: 'Weight Loss' },
                    { value: 'weight_gain', label: 'Weight Gain' },
                    { value: 'muscle_gain', label: 'Muscle Gain' },
                    { value: 'maintenance', label: 'Maintenance' },
                  ].map((goal) => (
                    <label
                      key={goal.value}
                      className="flex items-center p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="goalType"
                        value={goal.value}
                        checked={formData.fitnessGoals?.goalType === goal.value}
                        onChange={(e) => handleInputChange('fitnessGoals', 'goalType', e.target.value)}
                        className="mr-3 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="font-medium">{goal.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Target Weight (kg)</label>
                  <input
                    type="number"
                    value={formData.fitnessGoals?.targetWeight || ''}
                    onChange={(e) =>
                      handleInputChange(
                        'fitnessGoals',
                        'targetWeight',
                        e.target.value === '' ? '' : parseInt(e.target.value, 10)
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Timeline (days)</label>
                  <input
                    type="number"
                    value={formData.fitnessGoals?.timeline || ''}
                    onChange={(e) =>
                      handleInputChange(
                        'fitnessGoals',
                        'timeline',
                        e.target.value === '' ? '' : parseInt(e.target.value, 10)
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-emerald-50 to-orange-50 rounded-xl p-6 border border-emerald-100">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-emerald-100 rounded-full">
            <AlertTriangle className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Profile Summary</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Current BMI:</span>
                <div className="font-semibold">
                  {formData.personalInfo?.height && formData.personalInfo?.weight
                    ? (formData.personalInfo.weight / Math.pow(formData.personalInfo.height / 100, 2)).toFixed(1)
                    : 'N/A'}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Goal:</span>
                <div className="font-semibold capitalize">
                  {formData.fitnessGoals?.goalType?.replace('_', ' ') || 'Not set'}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Activity Level:</span>
                <div className="font-semibold capitalize">
                  {formData.personalInfo?.activityLevel?.replace('_', ' ') || 'Not set'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileGoals;
