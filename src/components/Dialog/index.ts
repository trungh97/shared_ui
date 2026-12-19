import { Dialog, type DialogProps } from './Dialog';

export { Dialog };
export type { DialogProps };

/** The old name, kept so existing callers compile. Prefer `Dialog`. */
export const Modal = Dialog;
/** The old name, kept so existing callers compile. Prefer `DialogProps`. */
export type ModalProps = DialogProps;
