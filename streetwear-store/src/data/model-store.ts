const DB = "streetx-models";
function openModels(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("models");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function modelOperation(key: string, action: "get" | "put" | "delete", file?: Blob): Promise<Blob | undefined> {
  const db = await openModels();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("models", action === "get" ? "readonly" : "readwrite");
    const store = tx.objectStore("models");
    const request = action === "get" ? store.get(key) : action === "put" ? store.put(file, key) : store.delete(key);
    let result: Blob | undefined;
    request.onsuccess = () => { if (action === "get") result = request.result as Blob | undefined; };
    tx.oncomplete = () => { db.close(); resolve(result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}
