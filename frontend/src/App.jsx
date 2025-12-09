import './App.css';
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import axios from 'axios';

const queryClient = new QueryClient();
const API_URL = 'http://localhost:8000/api/ads/campaigns/';

const fetchCampaigns = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

const createCampaign = async (newCampaign) => {
  return await axios.post(API_URL, newCampaign);
};

const updateCampaign = async ({ id, data }) => {
  return await axios.patch(`${API_URL}${id}/`, data);
};

function CampaignManager() {
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({ name: '', budget: '', keywords: '' });
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const { data: campaigns, isLoading, isError, error } = useQuery({
    queryKey: ['campaigns'],
    queryFn: fetchCampaigns,
    refetchInterval: 5000,
  });

  const mutation = useMutation({
    mutationFn: (data) => {
      if (editingId) {
        return updateCampaign({ id: editingId, data });
      } else {
        return createCampaign(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['campaigns']);
      setMsg({ type: 'success', text: editingId ? 'Campaña actualizada correctamente' : 'Campaña creada con éxito' });
      resetForm();
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    },
    onError: (err) => {
      setMsg({ type: 'error', text: 'Error al guardar. Revisa los datos.' });
      console.error(err);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.budget) return;
    mutation.mutate(formData);
  };

  const handleEdit = (campaign) => {
    setEditingId(campaign.id);
    setFormData({
      name: campaign.name,
      budget: campaign.budget,
      keywords: campaign.keywords
    });
    setMsg({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({ name: '', budget: '', keywords: '' });
    setEditingId(null);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Gestor de Campañas Amazon Ads</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-700">
            {editingId ? '✏️ Editar Campaña' : '➕ Nueva Campaña'}
          </h2>
          {editingId && (
            <button onClick={resetForm} className="text-sm text-red-500 hover:underline">
              Cancelar edición
            </button>
          )}
        </div>

        {msg.text && (
          <div className={`p-3 mb-4 rounded text-sm ${msg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-1">
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Nombre</label>
            <input
              type="text"
              className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none text-black"
              placeholder="Ej: Verano 2025"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Presupuesto</label>
            <input
              type="number"
              step="0.01"
              className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none text-black"
              placeholder="1000.00"
              value={formData.budget}
              onChange={e => setFormData({...formData, budget: e.target.value})}
              required
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Keywords</label>
            <input
              type="text"
              className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none text-black"
              placeholder="zapatos, moda, oferta"
              value={formData.keywords}
              onChange={e => setFormData({...formData, keywords: e.target.value})}
            />
          </div>
          <div className="md:col-span-1 flex items-end">
            <button 
              type="submit" 
              disabled={mutation.isPending}
              className={`w-full py-2 px-4 rounded font-bold text-white hover:underline transition-colors
                ${editingId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'}
                ${mutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {mutation.isPending ? 'Guardando...' : (editingId ? 'Actualizar (PATCH)' : 'Crear (POST)')}
            </button>
          </div>
        </form>
      </div>

      {isLoading && <p className="text-center text-gray-500">Cargando campañas...</p>}
      {isError && <p className="text-center text-red-500">Error: {error.message}</p>}

      {!isLoading && !isError && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 font-semibold text-gray-700 text-sm uppercase">Nombre</th>
                <th className="p-4 font-semibold text-gray-700 text-sm uppercase">Estado</th>
                <th className="p-4 font-semibold text-gray-700 text-sm uppercase">Presupuesto</th>
                <th className="p-4 font-semibold text-gray-700 text-sm uppercase">Keywords</th>
                <th className="p-4 font-semibold text-gray-700 text-sm uppercase">ID Externo</th>
                <th className="p-4 font-semibold text-gray-700 text-sm uppercase text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {campaigns?.map((campaign) => (
                <tr key={campaign.id} className={`hover:bg-gray-50 transition-colors ${editingId === campaign.id ? 'bg-orange-50' : ''}`}>
                  <td className="p-4 font-medium text-gray-900">{campaign.name}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold tracking-wide border
                      ${campaign.status === 'ACTIVE' ? 'bg-green-100 text-green-800 border-green-200' : 
                        campaign.status === 'FAILED' ? 'bg-red-100 text-red-800 border-red-200' : 
                        campaign.status === 'PROCESSING' ? 'bg-blue-100 text-blue-800 border-blue-200' : 
                        'bg-yellow-100 text-yellow-800 border-yellow-200'
                      }`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">${campaign.budget}</td>
                  <td className="p-4 text-gray-500 text-sm italic">{campaign.keywords}</td>
                  <td className="p-4 text-gray-500 text-sm italic">{campaign.external_id}</td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleEdit(campaign)}
                      className="text-white font-semibold text-sm hover:underline"
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
              {campaigns?.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">No hay campañas registradas.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen min-w-screen bg-gray-100 p-8 font-sans">
        <CampaignManager />
      </div>
    </QueryClientProvider>
  );
}

export default App;