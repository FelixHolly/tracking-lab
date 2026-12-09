import { TechniqueCleanup } from '../experiment.model';
import { COOKIE, COPIES } from './cookie-respawning.collector';

// Everything this experiment keeps is in the browser, so forgetting it needs no request.
export const forgetCookieRespawning: TechniqueCleanup = async () => {
  document.cookie = `${COOKIE}=; Path=/; Max-Age=0; Secure; SameSite=Strict`;
  try {
    localStorage.removeItem(COPIES);
  } catch {
    // A browser that refuses storage has kept no copy there.
  }
  await deleteDatabase();
};

function deleteDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.deleteDatabase(COPIES);
    } catch {
      // No database access means no copy was kept in one.
      resolve();
      return;
    }
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('the database is still open'));
  });
}
