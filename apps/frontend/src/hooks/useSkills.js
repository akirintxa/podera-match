import { useState, useEffect } from 'react';

/**
 * Hook reutilizable para cargar las habilidades desde la BD
 * Devuelve: { skills, grouped, loading }
 * - skills: array plano [{ id, name, category, description }]
 * - grouped: objeto { 'Categoría': [{ id, name, description }] }
 */
export function useSkills() {
  const [skills, setSkills] = useState([]);
  const [grouped, setGrouped] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/skills')
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setSkills(data.data);
          setGrouped(data.grouped);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { skills, grouped, loading };
}
