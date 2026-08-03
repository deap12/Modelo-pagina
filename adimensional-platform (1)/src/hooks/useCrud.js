import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

/**
 * Hook genérico de CRUD para cualquier tabla.
 * table: nombre de la tabla en Supabase
 * select: string de columnas/relaciones a traer (por defecto "*")
 * orderBy: columna para ordenar por defecto
 */
export function useCrud(table, { select = '*', orderBy = 'sort_order', ascending = true } = {}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from(table).select(select).order(orderBy, { ascending });
    if (error) setError(error);
    else setRows(data || []);
    setLoading(false);
  }, [table, select, orderBy, ascending]);

  useEffect(() => { refresh(); }, [refresh]);

  async function create(values) {
    const { data, error } = await supabase.from(table).insert(values).select().single();
    if (error) throw error;
    await refresh();
    return data;
  }

  async function update(id, values) {
    const { error } = await supabase.from(table).update(values).eq('id', id);
    if (error) throw error;
    await refresh();
  }

  async function remove(id) {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
    await refresh();
  }

  async function duplicate(row) {
    const copy = { ...row };
    delete copy.id;
    delete copy.created_at;
    delete copy.updated_at;
    if (copy.title) copy.title = copy.title + ' (copia)';
    if (copy.name) copy.name = copy.name + ' (copia)';
    if (copy.stage_name) copy.stage_name = copy.stage_name + ' (copia)';
    const { error } = await supabase.from(table).insert(copy);
    if (error) throw error;
    await refresh();
  }

  async function togglePublish(id, current) {
    await update(id, { is_published: !current });
  }

  return { rows, loading, error, refresh, create, update, remove, duplicate, togglePublish };
}
