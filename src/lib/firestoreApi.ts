import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CollectionShelf,
  CustomCategory,
  CustomCategoryIcon,
  FavoriteDraft,
  FavoriteItem,
  IngredientItem,
  ItemCategory,
  ItemPriority,
  ItemStatus,
  OperationType,
  UserProfile,
} from '../types';
import { auth, db, handleFirestoreError } from './firebase';
import {
  clip,
  LIMITS,
  sanitizeCategoryDraft,
  sanitizeCollectionDraft,
  sanitizeFavoriteDraft,
  sanitizeIngredients,
} from './validation';

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Требуется вход в аккаунт.');
  }
  return uid;
}

function generateId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export async function ensureUserProfile(): Promise<UserProfile> {
  const user = auth.currentUser;
  if (!user) throw new Error('Требуется вход в аккаунт.');
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const profileData = {
      ownerId: user.uid,
      displayName: clip(user.displayName || 'Читатель', LIMITS.displayNameMax),
      email: clip(user.email || 'unknown@local', LIMITS.emailMax),
      theme: 'light' as const,
      seededStarter: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profileData);
    return {
      ownerId: profileData.ownerId,
      displayName: profileData.displayName,
      email: profileData.email,
      theme: profileData.theme,
      seededStarter: profileData.seededStarter,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserTheme(theme: 'light' | 'dark'): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/private/profile`;
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'profile'), {
      theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchCustomCategories(): Promise<CustomCategory[]> {
  const uid = requireUid();
  const path = `users/${uid}/categories`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const categories: CustomCategory[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CustomCategory, 'id'>),
    }));
    categories.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    return categories;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCustomCategory(
  name: string,
  icon: CustomCategoryIcon,
  defaultUnit: string
): Promise<CustomCategory> {
  const uid = requireUid();
  const clean = sanitizeCategoryDraft(name, icon, defaultUnit);
  if (!clean.name) throw new Error('Введите название категории.');
  const id = generateId('cat');
  const path = `users/${uid}/categories/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'categories', id), {
      ownerId: uid,
      name: clean.name,
      icon: clean.icon,
      defaultUnit: clean.defaultUnit,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      ownerId: uid,
      name: clean.name,
      icon: clean.icon,
      defaultUnit: clean.defaultUnit,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCustomCategory(
  id: string,
  name: string,
  icon: CustomCategoryIcon,
  defaultUnit: string
): Promise<void> {
  const uid = requireUid();
  const clean = sanitizeCategoryDraft(name, icon, defaultUnit);
  if (!clean.name) throw new Error('Введите название категории.');
  const path = `users/${uid}/categories/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'categories', id), {
      name: clean.name,
      icon: clean.icon,
      defaultUnit: clean.defaultUnit,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCustomCategory(
  id: string,
  attachedItemIds: string[]
): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/categories/${id}`;
  try {
    const batch = writeBatch(db);
    for (const itemId of attachedItemIds) {
      batch.update(doc(db, 'users', uid, 'items', itemId), {
        category: ItemCategory.ARTICLE,
        updatedAt: serverTimestamp(),
      });
    }
    batch.delete(doc(db, 'users', uid, 'categories', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCollections(): Promise<CollectionShelf[]> {
  const uid = requireUid();
  const path = `users/${uid}/collections`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const shelves: CollectionShelf[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CollectionShelf, 'id'>),
    }));
    shelves.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    return shelves;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCollectionShelf(
  name: string,
  description: string
): Promise<CollectionShelf> {
  const uid = requireUid();
  const clean = sanitizeCollectionDraft(name, description);
  if (!clean.name) throw new Error('Введите название полки.');
  const id = generateId('shelf');
  const path = `users/${uid}/collections/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'collections', id), {
      ownerId: uid,
      name: clean.name,
      description: clean.description,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      ownerId: uid,
      name: clean.name,
      description: clean.description,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCollectionShelf(
  id: string,
  name: string,
  description: string
): Promise<void> {
  const uid = requireUid();
  const clean = sanitizeCollectionDraft(name, description);
  if (!clean.name) throw new Error('Введите название полки.');
  const path = `users/${uid}/collections/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'collections', id), {
      name: clean.name,
      description: clean.description,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCollectionShelf(
  id: string,
  attachedItemIds: string[]
): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/collections/${id}`;
  try {
    const batch = writeBatch(db);
    for (const itemId of attachedItemIds) {
      batch.update(doc(db, 'users', uid, 'items', itemId), {
        collectionId: '',
        updatedAt: serverTimestamp(),
      });
    }
    batch.delete(doc(db, 'users', uid, 'collections', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchFavoriteItems(): Promise<FavoriteItem[]> {
  const uid = requireUid();
  const path = `users/${uid}/items`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FavoriteItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFavoriteItem(
  draft: FavoriteDraft,
  validCollectionIds?: Set<string>,
  validCustomCategoryIds?: Set<string>
): Promise<string> {
  const uid = requireUid();
  const clean = sanitizeFavoriteDraft(draft, validCollectionIds, validCustomCategoryIds);
  if (!clean.title) throw new Error('Введите название записи.');
  const id = generateId('item');
  const path = `users/${uid}/items/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'items', id), {
      ownerId: uid,
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFavoriteItemFull(
  id: string,
  draft: FavoriteDraft,
  validCollectionIds?: Set<string>,
  validCustomCategoryIds?: Set<string>
): Promise<void> {
  const uid = requireUid();
  const clean = sanitizeFavoriteDraft(draft, validCollectionIds, validCustomCategoryIds);
  if (!clean.title) throw new Error('Введите название записи.');
  const path = `users/${uid}/items/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'items', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateFavoriteStatus(
  id: string,
  status: ItemStatus,
  priority?: ItemPriority
): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/items/${id}`;
  const payload: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (priority) {
    payload.priority = priority;
  }
  try {
    await updateDoc(doc(db, 'users', uid, 'items', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateFavoriteProgress(
  id: string,
  checkpoint: string,
  progressCurrent: number,
  progressTotal: number,
  progressUnit: string,
  status?: ItemStatus
): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/items/${id}`;
  const payload: Record<string, unknown> = {
    checkpoint: clip(checkpoint, LIMITS.checkpointMax),
    progressCurrent: Math.max(0, Math.min(LIMITS.progressMax, progressCurrent)),
    progressTotal: Math.max(0, Math.min(LIMITS.progressMax, progressTotal)),
    progressUnit: clip(progressUnit, LIMITS.progressUnitMax),
    updatedAt: serverTimestamp(),
  };
  if (status) {
    payload.status = status;
  }
  try {
    await updateDoc(doc(db, 'users', uid, 'items', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateFavoriteIngredients(
  id: string,
  ingredients: IngredientItem[]
): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/items/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'items', id), {
      ingredients: sanitizeIngredients(ingredients),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateFavoriteRating(
  id: string,
  rating: number,
  takeaway: string,
  status?: ItemStatus
): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/items/${id}`;
  const payload: Record<string, unknown> = {
    rating: Math.max(0, Math.min(5, rating)),
    takeaway: clip(takeaway, LIMITS.takeawayMax),
    updatedAt: serverTimestamp(),
  };
  if (status) {
    payload.status = status;
  }
  try {
    await updateDoc(doc(db, 'users', uid, 'items', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFavoriteItem(id: string): Promise<void> {
  const uid = requireUid();
  const path = `users/${uid}/items/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'items', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Deletes a batch of item documents by ID (used to clean up previously seeded example records).
 */
export async function deleteItemsByIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const uid = requireUid();
  const path = `users/${uid}/items`;
  try {
    const batch = writeBatch(db);
    for (const id of ids) {
      batch.delete(doc(db, 'users', uid, 'items', id));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
