import { api } from "./api";

export interface Terminal {
  _id: string;
  name: string;
  state: string;
  city: string;
  feeAmount: number;
}

type TerminalId = string | { _id?: string; id?: string } | null;

function normalizeTerminalId(value?: TerminalId): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value.trim() || undefined;
  return value._id || value.id;
}

function terminalFeeAmount(terminal?: Terminal | null): number {
  const amount = Number(terminal?.feeAmount ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

export async function estimateUnionFee(params: {
  originState?: string;
  originCity?: string;
  originTerminal?: string;
  pickupTerminalId?: TerminalId;
}): Promise<number> {
  const pickupTerminalId = normalizeTerminalId(params.pickupTerminalId);

  if (pickupTerminalId) {
    try {
      const res = await api.get<Terminal>(`/terminals/${pickupTerminalId}`);
      return terminalFeeAmount(res.data);
    } catch {
      return 0;
    }
  }

  if (!params.originState) return 0;

  try {
    const res = await api.get<Terminal[]>("/terminals", {
      state: params.originState,
      ...(params.originCity ? { city: params.originCity } : {}),
    });
    const terminals = Array.isArray(res.data) ? res.data : [];

    if (params.originTerminal) {
      const term = params.originTerminal.trim().toLowerCase();
      const match = terminals.find((t) => t.name?.trim().toLowerCase() === term);
      return terminalFeeAmount(match);
    }
    return 0;
  } catch {
    return 0;
  }
}

export function getTripOriginForUnionFee(trip: {
  providerType?: string;
  route?: { origin?: { state?: string; city?: string; terminal?: string } };
  carpoolRoute?: { origin?: { state?: string; city?: string } };
  pickupPoint?: { terminalId?: TerminalId };
}) {
  if (trip.providerType === "carpool") {
    return {
      originState: trip.carpoolRoute?.origin?.state,
      originCity: trip.carpoolRoute?.origin?.city,
      pickupTerminalId: normalizeTerminalId(trip.pickupPoint?.terminalId),
    };
  }
  return {
    originState: trip.route?.origin?.state,
    originCity: trip.route?.origin?.city,
    originTerminal: trip.route?.origin?.terminal,
  };
}
