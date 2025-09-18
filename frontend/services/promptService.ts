import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import { AllCategoriesData } from '../types/promptData';

/**
 * Gets all categories of prompts and the specific prompts within each category from Firestore.
 * @returns Promise<AllCategoriesData | null> - The categories data or null if not found
 */
export const getAllCategories = async (): Promise<AllCategoriesData | null> => {
  try {
    const docRef = doc(db, 'speechPrompts', 'allCategories');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data() as AllCategoriesData;
      return data;
    } else {
      console.log('No such document!');
      return null;
    }
  } catch (error) {
    console.error('Error getting document:', error);
    throw error;
  }
};
