
  export interface Audio {

    isDescriptionVisible: boolean;
    isFormVisible: boolean; // ADĂUGA
    _id: string;          // ID-ul postării
    name: string;         // Numele postării
    description: string;  // Descrierea postării
 audio: string | string[]; 
   
    likes: any[];         // Array cu utilizatori care au dat like
    comments: any[];      // Array cu comentarii
    categoryId: string;   // ID-ul categoriei postării
    category: any;    
    postedBy: any
    
  }