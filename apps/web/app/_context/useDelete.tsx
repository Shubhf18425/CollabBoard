import { useMutation, useSelf } from "@liveblocks/react";

export const useDelete = () => {
    const selection = useSelf((me) => me.presence.selection);
    return useMutation((
        { storage, setMyPresence }
    ) => {
        const liveLayers = storage.get("layers");
        //@ts-expect-error
        const liveLayerIds = storage.get("layerIds") as string[];
        
        if (!selection || selection.length === 0) {
            return;
        }
        const remainingIds = liveLayerIds.filter((id: string) => !selection.includes(id));
        //@ts-expect-error
        liveLayerIds.clear();
        remainingIds.forEach((id: string) => liveLayerIds.push(id));
        
        // Delete the layers themselves
        selection.forEach((id: string) => {
            liveLayers.delete(id);
        });

        setMyPresence({ selection: [] }, { addToHistory: true });
    }, [selection]);
}