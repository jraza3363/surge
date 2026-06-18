export function cleanMongoDoc(doc: any): any {
    if (Array.isArray(doc)) {
      return doc.map(cleanMongoDoc);
    }
  
    if (doc && typeof doc === "object") {
      const cleaned: Record<string, any> = {};
      for (const key in doc) {
        const value = doc[key];
  
        if (value instanceof Date) {
          cleaned[key] = value.toISOString();
        } else if (typeof value === "object" && value !== null && value._bsontype === "ObjectId") {
          cleaned[key] = value.toString();
        } else if (typeof value === "object") {
          cleaned[key] = cleanMongoDoc(value); // recursively clean nested objects
        } else {
          cleaned[key] = value;
        }
      }
      return cleaned;
    }
  
    return doc;
  }
  