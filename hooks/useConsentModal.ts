import type { ConsentKind } from '@/constants/consent';
import { create } from 'zustand';

export interface ConsentRequest {
	kind: ConsentKind;
	// Runs after the consent is stored, e.g. to repeat the save.
	onAccept: () => void;
	onDecline?: () => void;
}

interface ConsentModalStore {
	isOpen: boolean;
	// Stays after closing, so that the texts don't disappear while the window fades out.
	request: ConsentRequest | null;
	ask: (request: ConsentRequest) => void;
	close: () => void;
}

const useConsentModal = create<ConsentModalStore>()((set) => ({
	isOpen: false,
	request: null,
	ask: (request) => set({ isOpen: true, request }),
	close: () => set({ isOpen: false }),
}));

export default useConsentModal;
