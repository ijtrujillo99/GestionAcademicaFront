import { alpha, createTheme } from '@mui/material/styles'
import type {} from '@mui/x-data-grid/themeAugmentation'

const azulOscuro = '#023047'
const azulPrincipal = '#0077B6'
const cian = '#90E0EF'
const superficieSuave = '#CAF0F8'
const advertenciaSuave = '#FDE9C9'
const blanco = '#FFFFFF'
const fondo = '#F5F7F8'
const textoSecundario = '#6B7280'
const borde = '#D1D5DB'

export const tema = createTheme({
  palette: {
    primary: {
      main: azulPrincipal,
      dark: azulOscuro,
      light: cian,
      contrastText: blanco,
    },
    secondary: {
      main: cian,
      dark: azulPrincipal,
      light: superficieSuave,
      contrastText: azulOscuro,
    },
    background: {
      default: fondo,
      paper: blanco,
    },
    text: {
      primary: azulOscuro,
      secondary: textoSecundario,
    },
    divider: borde,
    action: {
      active: azulOscuro,
      hover: alpha(azulPrincipal, 0.08),
      selected: superficieSuave,
      disabled: alpha(azulOscuro, 0.38),
      disabledBackground: alpha(azulOscuro, 0.08),
    },
    success: {
      main: '#2E7D4F',
      contrastText: blanco,
    },
    error: {
      main: '#B42318',
      contrastText: blanco,
    },
    warning: {
      main: '#B54708',
      light: advertenciaSuave,
      dark: '#93370D',
      contrastText: blanco,
    },
    info: {
      main: azulPrincipal,
      dark: azulOscuro,
      light: cian,
      contrastText: blanco,
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: 'system-ui, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontSize: '1.75rem',
      fontWeight: 700,
      lineHeight: 1.25,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '1.25rem',
      fontWeight: 650,
      lineHeight: 1.35,
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.45,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          WebkitTapHighlightColor: 'transparent',
        },
        body: {
          minHeight: '100svh',
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        color: 'primary',
        elevation: 0,
      },
      styleOverrides: {
        colorPrimary: ({ theme }) => ({
          backgroundColor: theme.palette.primary.dark,
          color: theme.palette.primary.contrastText,
        }),
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: 44,
          '&.MuiButton-contained.MuiButton-colorPrimary:hover': {
            backgroundColor: theme.palette.primary.dark,
          },
          '&.MuiButton-outlined.MuiButton-colorPrimary': {
            borderColor: theme.palette.primary.main,
            '&:hover': {
              borderColor: theme.palette.primary.dark,
              backgroundColor: alpha(theme.palette.primary.main, 0.08),
              color: theme.palette.primary.dark,
            },
          },
          '&.MuiButton-text.MuiButton-colorPrimary:hover': {
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            color: theme.palette.primary.dark,
          },
          '&.MuiButton-colorInherit.active': {
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            fontWeight: 700,
          },
        }),
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          minWidth: 44,
          minHeight: 44,
          '&:hover': {
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            color: theme.palette.primary.dark,
          },
        }),
      },
    },
    MuiLink: {
      defaultProps: {
        underline: 'hover',
      },
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.primary.main,
          '&:hover': {
            color: theme.palette.primary.dark,
          },
        }),
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: `0 1px 2px ${alpha(theme.palette.primary.dark, 0.06)}, 0 8px 24px ${alpha(theme.palette.primary.dark, 0.04)}`,
        }),
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(1.5, 2),
          '&:last-child': {
            paddingBottom: theme.spacing(1.5),
          },
        }),
      },
    },
    MuiCardActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(0.5, 1.5, 1.5),
        }),
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          borderRadius: theme.shape.borderRadius,
        }),
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: ({ theme }) => ({
          ...theme.typography.h2,
          padding: theme.spacing(3, 3, 1.5),
        }),
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(1.5, 3, 2),
        }),
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: theme.spacing(1, 3, 2.5),
          gap: theme.spacing(1),
        }),
      },
    },
    MuiTabs: {
      defaultProps: {
        textColor: 'primary',
        indicatorColor: 'primary',
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 44,
          '&.Mui-selected': {
            fontWeight: 700,
            color: theme.palette.primary.main,
            backgroundColor: theme.palette.secondary.light,
          },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.error.main,
          },
          '&.Mui-disabled': {
            backgroundColor: theme.palette.action.disabledBackground,
          },
        }),
        notchedOutline: ({ theme }) => ({
          borderColor: theme.palette.divider,
        }),
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ theme }) => ({
          '&.MuiAlert-standardWarning': {
            backgroundColor: theme.palette.warning.light,
            color: theme.palette.text.primary,
          },
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: ({ theme }) => ({
          fontWeight: 600,
          '&.MuiChip-filled.MuiChip-colorDefault': {
            backgroundColor: theme.palette.secondary.light,
            color: theme.palette.text.primary,
          },
        }),
      },
    },
    MuiPaginationItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          '&.Mui-selected': {
            fontWeight: 700,
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            '&:hover': {
              backgroundColor: theme.palette.primary.dark,
            },
          },
        }),
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.secondary.light,
        }),
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.divider,
          backgroundColor: theme.palette.background.paper,
          '--DataGrid-rowBorderColor': theme.palette.divider,
        }),
        columnHeader: ({ theme }) => ({
          backgroundColor: theme.palette.secondary.light,
          color: theme.palette.text.primary,
          fontWeight: 650,
        }),
        footerContainer: ({ theme }) => ({
          borderColor: theme.palette.divider,
          backgroundColor: theme.palette.background.paper,
        }),
      },
    },
  },
})
