import { API } from "./API.js";


export async function searchProduct (chat_id) { 
  

  await API ('sendMessage' , 
    {
      chat_id : chat_id,
      text : 'نوع جست جوی مد نظر خود را انتخاب کنید : ',
      reply_markup : 
      {
        inline_keyboard :
        [
          [{text : 'جست جو بر اساس تمامی محصولات' , callback_data : 'allProduct_search'} , {text : 'جست جو بر اساس دسته بندی' , callback_data : 'categories_search'}]
        ]
      }
    }
  )
}

export async function searchByName (chat_id)
{
  await API ('sendMessage' , {
    chat_id : chat_id,
    text : 'نام محصول مدنظر را وارد کنید : '
  })
}

export async function searchByCategories (chat_id){
  await API('sendMessage' , {
    chat_id : chat_id ,
    text :'لطفا دسته مد نظر خود را وارد کنید',
    reply_markup : 
    {
      inline_keyboard : [
        [{text : 'موبایل' , callback_data :'phoneSearch'},{text : 'لپ تاپ' , callback_data : 'laptopSearch'}],
        [{text : 'هدفون' , callback_data :'headphoneSearch'},{text : 'لوازم جانبی' , callback_data : 'extraSearch'}],
      ]

    }
  })
}