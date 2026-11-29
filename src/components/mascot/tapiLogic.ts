// Mapeo exclusivo de presentación de energía a imagen; el total viene de Spring Boot.
export type TapiMood =
  | 'neutro' | 'saludando' | 'explicando' | 'feliz'
  | 'pensando' | 'animo' | 'cansado' | 'durmiendo'
  | 'logro' | 'insignia' | 'bloqueado' | 'sin_conexion';

export function tapiForEnergy(available: number | null | undefined): TapiMood {
  if (available == null || !Number.isInteger(available) || available < 0 || available > 4) return 'neutro';
  switch (available) {
    case 0: return 'durmiendo';
    case 1: return 'cansado';
    case 2: return 'neutro';
    case 3:
    case 4: return 'feliz';
    default: return 'neutro';
  }
}

export function tapiForAssessment(result: 'approved' | 'not_approved' | null): TapiMood {
  if (result === 'approved') return 'logro';
  if (result === 'not_approved') return 'animo';
  return 'pensando';
}
