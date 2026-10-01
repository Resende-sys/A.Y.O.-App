import type { Beat, BeatInput } from '../../../shared/types'

interface Meta {
  label: string
  className: string
}

export const CHANNEL_META: Record<Beat['channel'], Meta> = {
  dm_instagram: { label: 'DM Instagram', className: 'badge-pink' },
  youtube: { label: 'YouTube', className: 'badge-red' },
  beatstars: { label: 'BeatStars', className: 'badge-blue' },
  airbit: { label: 'Airbit', className: 'badge-teal' },
  indicacao: { label: 'Indicação', className: 'badge-yellow' },
  presencial: { label: 'Presencial / cena', className: 'badge-green' },
  site_proprio: { label: 'Site próprio', className: 'badge-blue' },
  whatsapp: { label: 'WhatsApp', className: 'badge-green' },
  outro: { label: 'Outro', className: 'badge-gray' }
}

export const CHANNEL_OPTIONS = (Object.keys(CHANNEL_META) as Beat['channel'][]).map((value) => ({
  value,
  label: CHANNEL_META[value].label
}))

export const SALE_TYPE_META: Record<Beat['sale_type'], Meta> = {
  lease_mp3: { label: 'Lease MP3', className: 'badge-blue' },
  lease_wav: { label: 'Lease WAV', className: 'badge-blue' },
  lease_trackout: { label: 'Lease Trackout', className: 'badge-teal' },
  lease_ilimitado: { label: 'Lease Ilimitado', className: 'badge-pink' },
  exclusividade: { label: 'Exclusividade', className: 'badge-red' },
  producao_sob_encomenda: { label: 'Produção sob encomenda', className: 'badge-yellow' },
  pacote_faixas: { label: 'Pacote de faixas', className: 'badge-teal' },
  mix_master: { label: 'Mix/Master', className: 'badge-green' },
  sample_pack: { label: 'Sample pack', className: 'badge-gray' },
  outro: { label: 'Outro', className: 'badge-gray' }
}

export const SALE_TYPE_OPTIONS = (Object.keys(SALE_TYPE_META) as Beat['sale_type'][]).map(
  (value) => ({ value, label: SALE_TYPE_META[value].label })
)

export const BEAT_STATUS_META: Record<Beat['status'], Meta> = {
  recebido: { label: 'Recebido', className: 'badge-green' },
  a_receber: { label: 'A receber', className: 'badge-yellow' },
  cancelado: { label: 'Cancelado', className: 'badge-red' }
}

export const BEAT_STATUS_OPTIONS = (Object.keys(BEAT_STATUS_META) as Beat['status'][]).map(
  (value) => ({ value, label: BEAT_STATUS_META[value].label })
)

export const RECURRING_META: Record<Beat['recurring'], Meta> = {
  sim: { label: 'Sim', className: 'badge-blue' },
  nao: { label: 'Não', className: 'badge-gray' }
}

export const RECURRING_OPTIONS = (Object.keys(RECURRING_META) as Beat['recurring'][]).map(
  (value) => ({ value, label: RECURRING_META[value].label })
)

export function beatToInput(beat: Beat): BeatInput {
  return {
    name: beat.name,
    client: beat.client,
    channel: beat.channel,
    sale_type: beat.sale_type,
    status: beat.status,
    recurring: beat.recurring,
    value: beat.value,
    sale_date: beat.sale_date,
    notes: beat.notes
  }
}
