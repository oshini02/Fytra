import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, RefreshCw } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';
import MealCard from '../../components/MealCard';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const PersonalizedPlan = () => {
  const { state, dispatch } = useApp();
  const planRef = useRef(null);
  const navigate = useNavigate();

  const [needsSetup, setNeedsSetup] = useState(false);
  const [setupMsg, setSetupMsg] = useState('Please set up your Profile & Goals.');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const todayStr = useMemo(() => {
    try {
      return new Date().toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      });
    } catch {
      return new Date().toISOString().split('T')[0];
    }
  }, []);

  useEffect(() => {
    const fetchPersonalized = async () => {
      try {
        const personal = await api.get('/meal-plans/personalized', { params: { force: false } });
        let plan = personal?.data?.data || null;

        if (!plan) {
          const forced = await api.get('/meal-plans/personalized', { params: { force: true } });
          plan = forced?.data?.data || null;
        }

        if (!plan) {
          setNeedsSetup(true);
          dispatch({ type: 'SET_PERSONALIZED_PLAN', payload: null });
          return;
        }

        const day = plan.days?.[0] || {};
        const breakfast = typeof day.breakfast === 'object' ? day.breakfast : null;
        const lunch = typeof day.lunch === 'object' ? day.lunch : null;
        const dinner = typeof day.dinner === 'object' ? day.dinner : null;
        const snacksArr = Array.isArray(day.snacks) ? day.snacks.filter(s => typeof s === 'object') : [];

        const sumNutrition = (items) =>
          items.reduce(
            (acc, m) => {
              const n = m?.nutrition || {};
              return {
                calories: (acc.calories || 0) + (n.calories || 0),
                protein: (acc.protein || 0) + (n.protein || 0),
                carbs: (acc.carbs || 0) + (n.carbs || 0),
                fats: (acc.fats || 0) + (n.fats || 0),
              };
            },
            { calories: 0, protein: 0, carbs: 0, fats: 0 }
          );

        const totals = plan.totalNutrition || sumNutrition([breakfast, lunch, dinner, ...snacksArr].filter(Boolean));

        dispatch({
          type: 'SET_PERSONALIZED_PLAN',
          payload: {
            id: plan._id,
            userId: state.user?._id || state.user?.id || state.user?.userId || '1',
            date: new Date().toISOString().split('T')[0],
            meals: { breakfast, lunch, dinner, snacks: snacksArr },
            totalNutrition: totals,
            extraFoods: [],
          },
        });

        setNeedsSetup(false);
      } catch (e) {
        const code = e?.response?.data?.code;
        const msg =
          e?.response?.data?.message ||
          (code ? 'Please set up your Profile & Goals.' : 'Unable to load plan. Please try again.');
        if (code === 'PROFILE_REQUIRED' || code === 'GOAL_REQUIRED' || code === 'BMI_REQUIRED') {
          setNeedsSetup(true);
          setSetupMsg(msg);
          dispatch({ type: 'SET_PERSONALIZED_PLAN', payload: null });
          return;
        }
        setNeedsSetup(true);
        setSetupMsg(msg);
        dispatch({ type: 'SET_PERSONALIZED_PLAN', payload: null });
      }
    };

    fetchPersonalized();
  }, [dispatch, state.user?.id, state.user?.userId]);

  const handleDownloadPDF = async () => {
    if (!planRef.current) return;

    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(planRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`meal-plan-${state.personalizedPlan.date}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const regeneratePlan = async () => {
    try {
      const response = await api.get('/meal-plans/personalized', { params: { force: true } });
      const plan = response?.data?.data;
      if (!plan) {
        setNeedsSetup(true);
        dispatch({ type: 'SET_PERSONALIZED_PLAN', payload: null });
        return;
      }

      const day = plan.days?.[0] || {};
      const breakfast = typeof day.breakfast === 'object' ? day.breakfast : null;
      const lunch = typeof day.lunch === 'object' ? day.lunch : null;
      const dinner = typeof day.dinner === 'object' ? day.dinner : null;
      const snacks = Array.isArray(day.snacks) ? day.snacks.filter(s => typeof s === 'object') : [];

      const sumNutrition = (items) =>
        items.reduce(
          (acc, m) => {
            const n = m?.nutrition || {};
            return {
              calories: (acc.calories || 0) + (n.calories || 0),
              protein: (acc.protein || 0) + (n.protein || 0),
              carbs: (acc.carbs || 0) + (n.carbs || 0),
              fats: (acc.fats || 0) + (n.fats || 0),
            };
          },
          { calories: 0, protein: 0, carbs: 0, fats: 0 }
        );

      const totals = plan.totalNutrition || sumNutrition([breakfast, lunch, dinner, ...snacks].filter(Boolean));

      dispatch({
        type: 'SET_PERSONALIZED_PLAN',
        payload: {
          id: plan._id,
          userId: state.user?._id || state.user?.id || state.user?.userId || '1',
          date: new Date().toISOString().split('T')[0],
          meals: { breakfast, lunch, dinner, snacks },
          totalNutrition: totals,
          extraFoods: [],
        },
      });
      setNeedsSetup(false);
    } catch (e) {
      const code = e?.response?.data?.code;
      const msg =
        e?.response?.data?.message ||
        (code ? 'Please set up your Profile & Goals.' : 'Unable to generate. Please try again.');
      setNeedsSetup(true);
      setSetupMsg(msg);
      dispatch({ type: 'SET_PERSONALIZED_PLAN', payload: null });
    }
  };

  if (needsSetup || !state.personalizedPlan) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Set up Profile & Goals</h2>
        <p className="text-gray-600 mb-4">{setupMsg}</p>
        <button
          onClick={() => navigate('/app/profile-goals')}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
        >
          Go to Profile
        </button>
      </div>
    );
  }

  const nutritionData = [
    { name: 'Protein', value: state.personalizedPlan.totalNutrition.protein, color: '#10B981' },
    { name: 'Carbs', value: state.personalizedPlan.totalNutrition.carbs, color: '#F97316' },
    { name: 'Fats', value: state.personalizedPlan.totalNutrition.fats, color: '#8B5CF6' },
  ];

  const dailyNutritionBars = [
    { name: 'Calories', value: state.personalizedPlan.totalNutrition.calories, target: 2000 },
    { name: 'Protein', value: state.personalizedPlan.totalNutrition.protein, target: 150 },
    { name: 'Carbs', value: state.personalizedPlan.totalNutrition.carbs, target: 250 },
    { name: 'Fats', value: state.personalizedPlan.totalNutrition.fats, target: 70 },
  ];

  const meals = state.personalizedPlan.meals || {};

  return (
    <div className="space-y-6">
      <div
        ref={planRef}
        className="pdf-container bg-white rounded-xl shadow-lg border border-gray-200 p-6 space-y-6"
      >
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-xl shadow-sm p-6 text-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-2xl font-bold">Your Personalized Meal Plan</h1>
              <p className="text-emerald-100">Today's nutritionally balanced meals designed for you</p>
              <p className="text-emerald-100 text-sm mt-1">Generated on {todayStr}</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={regeneratePlan}
                className="flex items-center space-x-2 px-4 py-2 bg-white text-emerald-700 rounded-lg hover:bg-emerald-50 transition-colors font-semibold"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Regenerate</span>
              </button>
              <button
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
                className="flex items-center space-x-2 px-4 py-2 bg-emerald-800 text-white rounded-lg hover:bg-emerald-900 transition-colors font-semibold disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                <span>{isGeneratingPDF ? 'Generating...' : 'Download PDF'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Nutrition Breakdown</h2>
            <div className="flex items-center justify-between">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={nutritionData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      label={({ value }) => `${value}g`}
                      labelLine={false}
                    >
                      {nutritionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}g`, '']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3 flex-1 pl-6">
                {nutritionData.map((item) => (
                  <div key={item.name} className="flex items-center space-x-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-medium text-gray-700">
                      {item.name}: <strong>{item.value}g</strong>
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-lg font-bold text-gray-900">
                    Total Calories:{' '}
                    <span className="text-emerald-600">
                      {state.personalizedPlan.totalNutrition.calories}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Daily Targets</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyNutritionBars} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    formatter={(value, name) => [value, name === 'value' ? 'Current' : 'Target']}
                  />
                  <Legend />
                  <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]} name="Current" />
                  <Bar dataKey="target" fill="#E5E7EB" radius={[4, 4, 0, 0]} name="Target" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-200 pb-3">Today's Meals</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 bg-white py-2 px-4 rounded-lg shadow-sm border border-gray-200 text-center">
                Breakfast
              </h3>
              <MealCard meal={meals.breakfast} />
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 bg-white py-2 px-4 rounded-lg shadow-sm border border-gray-200 text-center">
                Lunch
              </h3>
              <MealCard meal={meals.lunch} />
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 bg-white py-2 px-4 rounded-lg shadow-sm border border-gray-200 text-center">
                Dinner
              </h3>
              <MealCard meal={meals.dinner} />
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 bg-white py-2 px-4 rounded-lg shadow-sm border border-gray-200 text-center">
                Snacks
              </h3>
              {(meals.snacks || []).map((snack, index) => (
                <MealCard key={snack?._id || index} meal={snack} />
              ))}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-6 border border-emerald-200">
          <h3 className="text-lg font-semibold text-emerald-800 mb-4 text-center">Plan Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <p className="text-sm text-gray-600">Total Meals</p>
              <p className="text-xl font-bold text-emerald-700">4</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <p className="text-sm text-gray-600">Total Calories</p>
              <p className="text-xl font-bold text-emerald-700">
                {state.personalizedPlan.totalNutrition.calories}
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <p className="text-sm text-gray-600">Protein</p>
              <p className="text-xl font-bold text-emerald-700">
                {state.personalizedPlan.totalNutrition.protein}g
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <p className="text-sm text-gray-600">Carbs</p>
              <p className="text-xl font-bold text-emerald-700">
                {state.personalizedPlan.totalNutrition.carbs}g
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalizedPlan;