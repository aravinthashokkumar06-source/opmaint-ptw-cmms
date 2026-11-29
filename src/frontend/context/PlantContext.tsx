'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Plant {
  id: string;
  name: string;
  code: string;
  location?: string;
}

interface PlantContextType {
  selectedPlantId: string; // 'ALL' | 'plant-1' | 'plant-2'
  selectedPlant: Plant | null;
  plants: Plant[];
  setPlantId: (id: string) => void;
  loading: boolean;
}

// Enterprise default seed plants from Opmaint CMMS specification
const DEFAULT_PLANTS: Plant[] = [
  {
    id: 'plant-1',
    name: 'Chennai Automotive Assembly Plant',
    code: 'PLANT-CHE-01',
    location: 'Oragadam Industrial Corridor, Chennai',
  },
  {
    id: 'plant-2',
    name: 'Sriperumbudur Metal Stamping & Paint Facility',
    code: 'PLANT-SRP-02',
    location: 'SIPCOT Industrial Park, Sriperumbudur',
  },
];

const PlantContext = createContext<PlantContextType>({
  selectedPlantId: 'ALL',
  selectedPlant: null,
  plants: DEFAULT_PLANTS,
  setPlantId: () => {},
  loading: false,
});

export const PlantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedPlantId, setSelectedPlantId] = useState<string>('ALL');
  const [plants, setPlants] = useState<Plant[]>(DEFAULT_PLANTS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadPlants() {
      try {
        const res = await fetch('/api/metadata');
        const data = await res.json();
        if (data.plants && data.plants.length > 0) {
          setPlants(data.plants);
        }
      } catch (err) {
        console.error('Failed to load plant metadata', err);
      }
    }
    loadPlants();

    const saved = typeof window !== 'undefined' ? localStorage.getItem('opmaint_active_plant_id') : null;
    if (saved) {
      setSelectedPlantId(saved);
    }
  }, []);

  const setPlantId = (id: string) => {
    setSelectedPlantId(id);
    if (typeof window !== 'undefined') {
      localStorage.setItem('opmaint_active_plant_id', id);
      window.dispatchEvent(new CustomEvent('opmaint-plant-changed', { detail: { plantId: id } }));
    }
  };

  const selectedPlant = selectedPlantId === 'ALL' ? null : plants.find(p => p.id === selectedPlantId) || null;

  return (
    <PlantContext.Provider value={{ selectedPlantId, selectedPlant, plants, setPlantId, loading }}>
      {children}
    </PlantContext.Provider>
  );
};

export const usePlant = () => useContext(PlantContext);
