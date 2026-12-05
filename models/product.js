import {db} from '../Database/db.js';


export async function GetCount (categories){
  const Query = {'categories' : categories};
  const productColl_count = db.collection('products');
  const count = await productColl_count.countDocuments(Query)
  console.log(count)
  return count
}

export async function GetProducts (categories ='phone' , page = 1){
  const productColl = db.collection('products'); // ==> collection object
  try{
    //options 
      
      const sort = {'name' : 1};
      const projection ={'_id':0 , 'createTime':0};
      const limit = 3;
      const skip = (page - 1) *limit;
    
    const resultAll =await productColl.find({categories:categories})
    .sort(sort)
    .project(projection)
    .limit(limit)
    .skip(skip)
    .toArray()

    return resultAll;
    
  
  }
  catch(error){
    console.log(`error is : ${error.message}`);
    throw error;
  }
  
}


export async function InsertProduct (product)
{
  const productColl = db.collection('products'); // ==> collection object
  const doc = 
  {
    name : product.name,
    price : product.price ,
    categories : product.categories,
    photo : product.photo ?? null,
    createTime : new Date()
  }

  const inserted_data = await productColl.insertOne(doc)
  console.log(inserted_data.insertedId)
  return inserted_data

}

export async function searchProduct_database(name , categories = '',page = 1)
{
  const productColl = db.collection('products'); // ==> collection object
  try{
    const query = {name : {$regex : name , $options : 'i'}}
    
    //options 
    if (categories && categories !== '')
      {
        query.categories = categories
      }  

      const sort = {'name' : 1};
      const projection ={'_id':0 , 'createTime':0};
      const limit = 3;
      const skip = (page - 1) *limit;
    
    const resulsearch =await productColl
    .find(query)
    .sort(sort)
    .project(projection)
    .limit(limit)
    .skip(skip)
    .toArray()
    return resulsearch
  }
  catch(error){
    console.log(`error is : ${error.message}`);
    throw error;
  }
}
export async function GetCount_search (name , categories)
{
  const query = {name : {$regex : name , $options : 'i'}}
    
    //options 
    if (categories && categories !== '')
      {
        query.categories = categories
      }  
  const productColl_count = db.collection('products');
  const count = await productColl_count.countDocuments(query)
  console.log(count)
  return count
}