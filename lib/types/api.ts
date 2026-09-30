export type ApiEnvelope<T> = {
  status: boolean;
  data: T | null;
  message?: string;
};

export type UnwrapEnvelopeOptions = {
  allowNullData?: boolean;
};

export function unwrapEnvelope<T>(
  envelope: ApiEnvelope<T>,
  fallbackMessage: string,
  options?: UnwrapEnvelopeOptions
): T {
  if (!envelope.status) {
    throw new Error(envelope.message?.trim() || fallbackMessage);
  }
  if (options?.allowNullData) {
    return envelope.data as T;
  }
  if (envelope.data === null || envelope.data === undefined) {
    throw new Error(envelope.message?.trim() || fallbackMessage);
  }
  return envelope.data;
}

