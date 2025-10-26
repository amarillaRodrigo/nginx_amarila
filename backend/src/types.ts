export type TaskEstado = 'pendiente' | 'completada';

export interface Task {
  id: number;
  titulo: string;
  descripcion: string | null;
  estado: TaskEstado;
  created_at: string;
  updated_at: string;
}