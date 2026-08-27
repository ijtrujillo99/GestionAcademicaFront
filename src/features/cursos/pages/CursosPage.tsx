import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { CursoCard } from '@/features/cursos/components/CursoCard'
import { useCursos } from '@/features/cursos/hooks/useCursos'
import { ErrorCarga, EstadoCarga } from '@/shared/components/EstadoCarga'

export function CursosPage() {
  const { data, isPending, isError, error } = useCursos()
  const cantidad = data?.length ?? 0

  return (
    <Stack spacing={1.5}>
      <div>
        <Typography variant="h1">Mis cursos</Typography>
        <Typography color="text.secondary">
          Elige un curso para pasar lista, cargar notas o ver reportes.
        </Typography>
        {!isPending || data ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
            {cantidad === 1 ? '1 curso' : `${cantidad} cursos`}
          </Typography>
        ) : null}
      </div>

      {isPending && !data ? <EstadoCarga etiqueta="Cargando cursos…" /> : null}

      {isError ? <ErrorCarga error={error} /> : null}

      {!isError && data && data.length === 0 ? (
        <Stack spacing={0.5} sx={{ py: 3 }}>
          <Typography sx={{ fontWeight: 650 }}>No tienes cursos ofertados</Typography>
          <Typography color="text.secondary">
            Cuando tengas cursos asignados aparecerán aquí.
          </Typography>
        </Stack>
      ) : null}

      {!isError && data && data.length > 0
        ? data.map((curso) => <CursoCard key={curso.idCursoOfertado} curso={curso} />)
        : null}
    </Stack>
  )
}
