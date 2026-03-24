import { useQuery } from '@tanstack/react-query'
import {
  fetchProviders,
  fetchKPIs,
  fetchProgression,
  fetchCashFlow,
  fetchAlerts,
  fetchDenialReasons,
  fetchPayerRates,
} from '../api/apiClient'

export const useProviders = () =>
  useQuery({ queryKey: ['providers'], queryFn: fetchProviders })

export const useKPIs = (providers) =>
  useQuery({
    queryKey: ['kpis', providers],
    queryFn: () => fetchKPIs(providers),
  })

export const useProgression = (providers) =>
  useQuery({
    queryKey: ['progression', providers],
    queryFn: () => fetchProgression(providers),
  })

export const useCashFlow = (providers) =>
  useQuery({
    queryKey: ['cashflow', providers],
    queryFn: () => fetchCashFlow(providers),
  })

export const useAlerts = () =>
  useQuery({ queryKey: ['alerts'], queryFn: fetchAlerts })

export const useDenialReasons = (providers) =>
  useQuery({
    queryKey: ['denialReasons', providers],
    queryFn: () => fetchDenialReasons(providers),
  })

export const usePayerRates = (providers) =>
  useQuery({
    queryKey: ['payerRates', providers],
    queryFn: () => fetchPayerRates(providers),
  })
