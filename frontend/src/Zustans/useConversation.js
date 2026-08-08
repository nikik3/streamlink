import { create } from 'zustand';

const sameConversation = (a, b) => {
    if (!a || !b) return false;
    return a._id?.toString() === b._id?.toString() && Boolean(a.isRoom) === Boolean(b.isRoom);
};

const userConversation = create((set) => ({
    selectedConversation: null,
    setSelectedConversation: (selectedConversation) =>
        set((state) => ({
            selectedConversation,
            messages: sameConversation(state.selectedConversation, selectedConversation) ? state.messages : [],
        })),
    messages: [],
    setMessage: (messages) =>
        set((state) => ({
            messages: typeof messages === 'function' ? messages(state.messages) : messages,
        })),
}));

export default userConversation;
