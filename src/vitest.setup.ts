import { vi } from "vitest";
import "@testing-library/jest-dom";

// jsdom does not implement native <dialog> showModal/close.
HTMLDialogElement.prototype.showModal = vi.fn();
HTMLDialogElement.prototype.close = vi.fn();
