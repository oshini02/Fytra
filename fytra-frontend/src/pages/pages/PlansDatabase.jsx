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
  const [isEmpty, setIsEmpty] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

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

  // Real-time validation for individual fields
  const validateField = (section, field, value) => {
    let error = '';

    switch (field) {
      case 'age':
        if (!value) error = 'Age is required';
        else if (value < 13 || value > 120) error = 'Age must be between 13 and 120';
        break;
      
      case 'height':
        if (!value) error = 'Height is required';
        else if (value < 100 || value > 250) error = 'Height must be between 100cm and 250cm';
        break;
      
      case 'weight':
        if (!value) error = 'Weight is required';
        else if (value < 30 || value > 300) error = 'Weight must be between 30kg and 300kg';
        break;
      
      case 'targetWeight':
        if (!value) error = 'Target weight is required';
        else if (value < 30 || value > 300) error = 'Target weight must be between 30kg and 300kg';
        else if (formData.personalInfo.weight && formData.fitnessGoals.goalType) {
          const currentWeight = Number(formData.personalInfo.weight);
          const targetWeight = Number(value);
          
          if (formData.fitnessGoals.goalType === 'weight_loss' && targetWeight >= currentWeight) {
            error = 'Target weight must be less than current weight for weight loss';
          } else if ((formData.fitnessGoals.goalType === 'weight_gain' || formData.fitnessGoals.goalType === 'muscle_gain') && targetWeight <= currentWeight) {
            error = 'Target weight must be greater than current weight';
          } else if (formData.fitnessGoals.goalType === 'maintenance' && Math.abs(targetWeight - currentWeight) > 5) {
            error = 'Target weight should be close to current weight for maintenance';
          }
        }
        break;
      
      case 'timeline':
        if (!value) error = 'Timeline is required';
        else if (value < 7 || value > 1095) error = 'Timeline must be between 7 days and 3 years';
        break;
      
      default:
        break;
    }

    return error;
  };

  // Update validation errors when form data changes
  useEffect(() => {
    const errors = {};
    
    // Validate personal info
    const personalErrors = {};
    if (formData.personalInfo.age !== '') {
      const ageError = validateField('personalInfo', 'age', formData.personalInfo.age);
      if (ageError) personalErrors.age = ageError;
    }
    if (formData.personalInfo.height !== '') {
      const heightError = validateField('personalInfo', 'height', formData.personalInfo.height);
      if (heightError) personalErrors.height = heightError;
    }
    if (formData.personalInfo.weight !== '') {
      const weightError = validateField('personalInfo', 'weight', formData.personalInfo.weight);
      if (weightError) personalErrors.weight = weightError;
    }
    if (Object.keys(personalErrors).length > 0) {
      errors.personalInfo = personalErrors;
    }

    // Validate fitness goals
    const fitnessErrors = {};
    if (formData.fitnessGoals.targetWeight !== '') {
      const targetWeightError = validateField('fitnessGoals', 'targetWeight', formData.fitnessGoals.targetWeight);
      if (targetWeightError) fitnessErrors.targetWeight = targetWeightError;
    }
    if (formData.fitnessGoals.timeline !== '') {
      const timelineError = validateField('fitnessGoals', 'timeline', formData.fitnessGoals.timeline);
      if (timelineError) fitnessErrors.timeline = timelineError;
    }
    if (Object.keys(fitnessErrors).length > 0) {
      errors.fitnessGoals = fitnessErrors;
    }

    setValidationErrors(errors);
  }, [formData]);

  // Final validation before save
  const validateForm = () => {
    const errors = {};
    const { personalInfo, fitnessGoals } = formData;

    // Personal info validation
    if (!personalInfo.age) {
      if (!errors.personalInfo) errors.personalInfo = {};
      errors.personalInfo.age = 'Age is required';
    } else if (personalInfo.age < 13 || personalInfo.age > 120) {
      if (!errors.personalInfo) errors.personalInfo = {};
      errors.personalInfo.age = 'Age must be between 13 and 120';
    }

    if (!personalInfo.height) {
      if (!errors.personalInfo) errors.personalInfo = {};
      errors.personalInfo.height = 'Height is required';
    } else if (personalInfo.height < 100 || personalInfo.height > 250) {
      if (!errors.personalInfo) errors.personalInfo = {};
      errors.personalInfo.height = 'Height must be between 100cm and 250cm';
    }

    if (!personalInfo.weight) {
      if (!errors.personalInfo) errors.personalInfo = {};
      errors.personalInfo.weight = 'Weight is required';
    } else if (personalInfo.weight < 30 || personalInfo.weight > 300) {
      if (!errors.personalInfo) errors.personalInfo = {};
      errors.personalInfo.weight = 'Weight must be between 30kg and 300kg';
    }

    // Fitness goals validation
    if (!fitnessGoals.targetWeight) {
      if (!errors.fitnessGoals) errors.fitnessGoals = {};
      errors.fitnessGoals.targetWeight = 'Target weight is required';
    } else if (fitnessGoals.targetWeight < 30 || fitnessGoals.targetWeight > 300) {
      if (!errors.fitnessGoals) errors.fitnessGoals = {};
      errors.fitnessGoals.targetWeight = 'Target weight must be between 30kg and 300kg';
    }

    if (!fitnessGoals.timeline) {
      if (!errors.fitnessGoals) errors.fitnessGoals = {};
      errors.fitnessGoals.timeline = 'Timeline is required';
    } else if (fitnessGoals.timeline < 7 || fitnessGoals.timeline > 1095) {
      if (!errors.fitnessGoals) errors.fitnessGoals = {};
      errors.fitnessGoals.timeline = 'Timeline must be between 7 days and 3 years';
    }

    // Goal-specific validation
    if (personalInfo.weight && fitnessGoals.targetWeight) {
      const currentWeight = Number(personalInfo.weight);
      const targetWeight = Number(fitnessGoals.targetWeight);

      if (fitnessGoals.goalType === 'weight_loss' && targetWeight >= currentWeight) {
        if (!errors.fitnessGoals) errors.fitnessGoals = {};
        errors.fitnessGoals.targetWeight = 'Target weight must be less than current weight for weight loss';
      }

      if ((fitnessGoals.goalType === 'weight_gain' || fitnessGoals.goalType === 'muscle_gain') && targetWeight <= currentWeight) {
        if (!errors.fitnessGoals) errors.fitnessGoals = {};
        errors.fitnessGoals.targetWeight = 'Target weight must be greater than current weight';
      }

      if (fitnessGoals.goalType === 'maintenance' && Math.abs(targetWeight - currentWeight) > 5) {
        if (!errors.fitnessGoals) errors.fitnessGoals = {};
        errors.fitnessGoals.targetWeight = 'Target weight should be close to current weight for maintenance';
      }
    }

    return Object.keys(errors).length === 0;
  };

  const hasErrors = () => {
    return Object.keys(validationErrors).length > 0;
  };

  const isFormComplete = () => {
    const { personalInfo, fitnessGoals } = formData;
    return (
      personalInfo.age &&
      personalInfo.height &&
      personalInfo.weight &&
      fitnessGoals.targetWeight &&
      fitnessGoals.timeline
    );
  };

  const getFieldError = (section, field) => {
    return validationErrors[section]?.[field] || '';
  };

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

        setIsEmpty(isServerProfileEmpty(data));

        const newFormData = fromServerDoc(data);
        setFormData(newFormData);

        dispatch({
          type: 'SET_USER',
          payload: {
            ...state.user,
            personalInfo: newFormData.personalInfo,
            fitnessGoals: newFormData.fitnessGoals,
          },
        });
      } catch (e) {
        setError(e.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSave = async () => {
    if (!userId) {
      alert('No user available.');
      return;
    }

    if (!validateForm()) {
      alert('Please fix the validation errors before saving.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      const payload = toServerPayload(formData);
      await api.post(`/profile/${userId}`, payload);

      dispatch({
        type: 'SET_USER',
        payload: {
          ...state.user,
          personalInfo: formData.personalInfo,
          fitnessGoals: formData.fitnessGoals,
        },
      });

      setIsEmpty(false);
      alert('Profile updated successfully!');
    } catch (e) {
      setError(e.message || 'Failed to save profile');
      alert(`Error: ${e.message || 'Failed to save profile'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleAutoGenerate = async () => {
    if (!userId) return;
    
    if (!validateForm()) {
      alert('Please complete your profile with valid information before generating a plan.');
      return;
    }

    try {
      setSaving(true);
      await api.get('/meal-plans/personalized', { params: { userId, force: true } });
      alert('A new personalized plan has been generated and saved.');
    } catch (e) {
      alert('Failed to auto-generate plan: ' + (e.message || 'Please check your profile information'));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!userId) return;
    if (!window.confirm('This will delete your profile and current personalized plan selection. Continue?')) return;
    try {
      await api.delete(`/profile/${userId}`);
      dispatch({ type: 'SET_PERSONALIZED_PLAN', payload: null });
      setFormData({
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
      setValidationErrors({});
      setIsEmpty(true);
      alert('Profile and plan reset. You can set them up again.');
    } catch (e) {
      alert('Failed to reset profile');
    }
  };

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'goals', label: 'Fitness Goals', icon: Target },
  ];

  const calculateBMI = () => {
    if (!formData.personalInfo.height || !formData.personalInfo.weight) return null;
    
    const heightInMeters = formData.personalInfo.height / 100;
    return (formData.personalInfo.weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi) => {
    if (!bmi) return '';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal weight';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  const bmi = calculateBMI();
  const bmiCategory = getBMICategory(bmi);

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
              className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:bg-orange-300 disabled:cursor-not-allowed"
              disabled={loading || saving || hasErrors() || !isFormComplete()}
            >
              <Activity className="h-4 w-4" />
              <span>Auto-Generate Plan</span>
            </button>
            <button
              onClick={handleReset}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
              disabled={loading || saving}
            >
              <span>Reset Profile & Goals</span>
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              disabled={loading || saving || hasErrors() || !isFormComplete()}
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving…' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </div>

      {!loading && !error && isEmpty && (
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-start space-x-3">
          <div className="p-2 bg-white rounded-full border border-emerald-200">
            <Info className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="text-sm">
            <div className="font-semibold text-gray-900">Let's set things up</div>
            <div className="text-gray-700">
              Fill in your age, height, weight, activity level, and a goal (e.g., weight loss).
              Then click <span className="font-medium">Save Changes</span>.
            </div>
          </div>
        </div>
      )}

      {hasErrors() && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center space-x-2 text-red-800 mb-2">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-semibold">Please fix the following errors:</span>
          </div>
          <ul className="text-sm text-red-700 list-disc list-inside space-y-1">
            {Object.entries(validationErrors).map(([section, fields]) =>
              Object.entries(fields).map(([field, error]) => (
                <li key={`${section}-${field}`}>{error}</li>
              ))
            )}
          </ul>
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.personalInfo?.age || ''}
                    onChange={(e) => handleInputChange('personalInfo', 'age', e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      getFieldError('personalInfo', 'age') ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter your age"
                  />
                  {getFieldError('personalInfo', 'age') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('personalInfo', 'age')}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender <span className="text-red-500">*</span>
                  </label>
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Height (cm) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.personalInfo?.height || ''}
                    onChange={(e) => handleInputChange('personalInfo', 'height', e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      getFieldError('personalInfo', 'height') ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter height in cm"
                  />
                  {getFieldError('personalInfo', 'height') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('personalInfo', 'height')}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Weight (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.personalInfo?.weight || ''}
                    onChange={(e) => handleInputChange('personalInfo', 'weight', e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      getFieldError('personalInfo', 'weight') ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter weight in kg"
                  />
                  {getFieldError('personalInfo', 'weight') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('personalInfo', 'weight')}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Activity Level <span className="text-red-500">*</span>
                </label>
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
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Primary Goal <span className="text-red-500">*</span>
                </label>
                <div className="grid md:grid-cols-2 gap-3">
                  {[
                    { value: 'weight_loss', label: 'Weight Loss' },
                    { value: 'weight_gain', label: 'Weight Gain' },
                    { value: 'muscle_gain', label: 'Muscle Gain' },
                    { value: 'maintenance', label: 'Maintenance' },
                  ].map((goal) => (
                    <label
                      key={goal.value}
                      className="flex items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Weight (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.fitnessGoals?.targetWeight || ''}
                    onChange={(e) => handleInputChange('fitnessGoals', 'targetWeight', e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      getFieldError('fitnessGoals', 'targetWeight') ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter target weight"
                  />
                  {getFieldError('fitnessGoals', 'targetWeight') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('fitnessGoals', 'targetWeight')}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Timeline (days) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.fitnessGoals?.timeline || ''}
                    onChange={(e) => handleInputChange('fitnessGoals', 'timeline', e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                      getFieldError('fitnessGoals', 'timeline') ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter timeline in days"
                  />
                  {getFieldError('fitnessGoals', 'timeline') && (
                    <p className="mt-1 text-sm text-red-600">{getFieldError('fitnessGoals', 'timeline')}</p>
                  )}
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
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Profile Summary</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Current BMI:</span>
                <div className="font-semibold">
                  {bmi ? `${bmi} (${bmiCategory})` : 'N/A'}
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
              <div>
                <span className="text-gray-600">Status:</span>
                <div className={`font-semibold ${hasErrors() || !isFormComplete() ? 'text-red-600' : 'text-emerald-600'}`}>
                  {hasErrors() ? 'Validation Errors' : !isFormComplete() ? 'Incomplete' : 'Ready to Save'}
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