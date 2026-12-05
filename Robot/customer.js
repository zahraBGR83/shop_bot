

import {API} from './API.js'
import { GetProducts , GetCount, searchProduct_database ,GetCount_search} from '../models/product.js';
import { searchProduct , searchByCategories,searchByName } from './searchProduct.js';

const customer_state = new Map();
const DEFAULT_PIC = '1398689475:-8093727463507222784:1:b7c446456bf8441ad42d2e27162583dd54fa1a774aab59759f7b5e497e4ebbe54854137fdaa18cc73c7b7805ace94705'

const customer_searchState = new Map ();


export async function customerPannel(update){

    const msg = update.message;
    const callback = update.callback_query;
    const chat_id = update.message?.chat.id ?? update.callback_query?.message.chat.id
    if(!customer_state.has(chat_id)){
      customer_state.set(chat_id,{
      categories :'',
      page : 1,
      messageIds : [],
      total_page : 1
    })
    }
    if(!customer_searchState.has(chat_id))
    {
      customer_searchState.set(chat_id , 
        {
          state : '',
          categories :'',
          name :'',
          page : 1,
          messageIds : [],
          total_page : 1
        }
      )
    }
    const stateSearch = customer_searchState.get(chat_id)
    
    if(msg)
    {
    if(typeof(msg.text) === 'string')
      {
        switch(msg.text)
        {
          case '/start':
          {
            const res_start = await API ('sendMessage',{
              chat_id : chat_id,
              text : `سلام _${msg.from.first_name}_ ، به فروشگاه ما خوش آمدید`,
              reply_markup :{
                inline_keyboard :[
                  [{ text : 'سفارش های من' , callback_data : 'orders'},{text : 'مشاهده محصولات' , callback_data :'products'}],
                  [{ text : 'ارتباط با مدیر' , callback_data : 'admin_call'},{text : 'جست‌وجوی محصول' , callback_data : 'search'}]
                ]
              }
            })
            if(customer_searchState.has(chat_id))
            {
              customer_searchState.delete(chat_id)
            }
            return;
          }
          case 'سلام':
            {
              const res_hi = await API ('sendMessage',{
                chat_id : chat_id,
                text : `سلام *${msg.from.first_name}* `,
              })
              return
            }
        }
        if(customer_searchState.has(chat_id)){
          if (stateSearch.state === 'awaiting_name'){
            try{
            stateSearch.page = 1;
            stateSearch.messageIds = []
            stateSearch.name = msg.text
            const result_search = await searchProduct_database(stateSearch.name, stateSearch.categories) // result of search that return from database ;
            await sendResultSearch(result_search , chat_id)
            }
            finally {
             customer_searchState.delete(chat_id) 
            }
            
          }
        
          
        }
      }
    }
    if(callback)
    {
      await custormer_callback(callback , chat_id)
    }
    
    
  
}

async function custormer_callback (callback , chat_id){
  await API('answerCallbackQuery',{callback_query_id : callback.id}); // answer to callback for inline keyboard
  const state =customer_state.get(chat_id)
  const stateSearch = customer_searchState.get(chat_id)
  if(!stateSearch)
  {
    customer_state.set(chat_id,{
      categories :'',
      page : 1,
      messageIds : [],
      total_page : 1
    })
  }
  switch (callback.data)
  {
    case 'products':
      {
      await API('sendMessage' , { // return this to product callback data
        chat_id : chat_id,
        text : 'لطفا دسته مورد نظر خود را انتخاب کنید',
        reply_markup:{inline_keyboard :[
          [{text : 'موبایل' , callback_data : 'phone'}, {text : 'لپ تاپ' , callback_data : 'laptop'}],
          [{text : 'لوازم جانبی' , callback_data : 'extra'} , {text : 'هدفون' , callback_data : 'headphone'}]
        ]}
      })
      break;
      }
    case 'orders':
      {
        break;
      }
      // ________________search Buttons________________________
    case 'search':
      {
        
        await searchProduct(chat_id);
        break;
      }
    case 'allProduct_search':
      {
        stateSearch.state = 'awaiting_name';
        stateSearch.categories = ''
        stateSearch.page = 1
        stateSearch.messageIds=[]
        await searchByName (chat_id);
        break;
      }
      case 'categories_search' :
      {
        stateSearch.state = 'awaiting_categorie'
        await searchByCategories(chat_id)
        break;
      }
      case 'phoneSearch':
      {
  
        stateSearch.state = 'awaiting_name';
        stateSearch.categories = 'phone'
        await searchByName (chat_id);
        break;

      }
      case 'laptopSearch':
      {
        stateSearch.state = 'awaiting_name';
        stateSearch.categories = 'laptop'
        await searchByName (chat_id);
        break;
      }
      case 'headphoneSearch':
      {
        stateSearch.state = 'awaiting_name';
        stateSearch.categories = 'headphone'
        await searchByName (chat_id);
        break;
      }
      case 'extraSearch':
      {
        stateSearch.state = 'awaiting_name';
        stateSearch.categories = 'extra'
         await searchByName (chat_id);
        break;
      }
      //______________________________admin call ________________________________-
    case 'admin_call':
      {
        break;
      }
    case 'phone':
      {
        state.categories ='phone'
        state.page = 1
        const phone_products = await GetProducts(state.categories,state.page);
        await sendProducts (phone_products , chat_id)
        break;
      }
    case 'laptop' :
      {
        state.categories ='laptop'
        state.page = 1
        const laptop_products = await GetProducts(state.categories,state.page);
        await sendProducts (laptop_products , chat_id)
        break;
      }
    case 'extra' : 
      {
        state.categories ='extra'
        state.page = 1
        const extra_products = await GetProducts(state.categories,state.page); // send a array with objects with this field (name , price , categories , photo)
        await sendProducts (extra_products , chat_id)
        break;
      }
    case 'headphone':
      {
        state.categories ='headphone'
        state.page = 1
        const headphone_products = await GetProducts(state.categories,state.page);
        await sendProducts (headphone_products , chat_id)
        break;
      }
    case 'next_page':
      {
        if(state.page < state.total_page){
        for (const message of state.messageIds)
          {
           await API ('deleteMessage' , {
          chat_id : chat_id,
          message_id : Number(message)
          }) 
          }
          state.page = state.page + 1;
          state.messageIds = []
          const next_page_product =await GetProducts(state.categories , state.page)
          await sendProducts(next_page_product,chat_id)
          break;
        
      }
    }
    case 'previous_page' :
      {
        if(state.page > 1)
        {
          for (const message of state.messageIds)
          {
           await API ('deleteMessage' , {
          chat_id : chat_id,
          message_id : Number(message)
          }) 
          }
          state.page = state.page - 1;
          state.messageIds = []
          const previous_page_product =await GetProducts(state.categories , state.page)
          await sendProducts(previous_page_product,chat_id)
        }
        break;
      }
      case 'next_page_search':
        {
           if(stateSearch.page < stateSearch.total_page){
        for (const message of stateSearch.messageIds)
          {
           await API ('deleteMessage' , {
          chat_id : chat_id,
          message_id : Number(message)
          }) 
          }
          stateSearch.page = stateSearch.page + 1;
          stateSearch.messageIds = []
          const next_page_product =await searchProduct_database(stateSearch.name , stateSearch.categories ,stateSearch.page)
          await sendResultSearch(next_page_product,chat_id)
          break;
        }
  }
      case 'previous_page_search' :
        {
           if(stateSearch.page > 1)
        {
          for (const message of stateSearch.messageIds)
          {
           await API ('deleteMessage' , {
          chat_id : chat_id,
          message_id : Number(message)
          }) 
          }
          stateSearch.page = stateSearch.page - 1;
          stateSearch.messageIds = []
          const previous_page_product =await searchProduct_database(stateSearch.name , stateSearch.categories , stateSearch.page)
          await sendResultSearch(previous_page_product,chat_id)
        }
        }
}}


async function sendProducts (products , chat_id) // product , is 3 product from database[{product 1},{product 2} ,{product 3}]
{
  
  const state =customer_state.get(chat_id)
  const total_product = await GetCount(state.categories);
  state.total_page = Math.ceil(total_product/3) || 1
  for (const product of products) // {product x}
{
  const result_sendProduct = await API('sendPhoto' ,
    {
      chat_id : chat_id,
      photo : product.photo || DEFAULT_PIC,
      caption : `نام محصول : ${product.name}\n
      قیمت محصول : ${product.price}`,
      reply_markup : {
        inline_keyboard :[
          [{text : 'ثبت سفارش' , callback_data : 'submit_order'}]
        ]
      }
    }
  )
  console.log(result_sendProduct)
  state.messageIds.push(result_sendProduct.result.message_id)
}
const result_sendButton = await API('sendMessage', 
  {
    chat_id : chat_id,
    text :`صفحه ${state.page} از ${state.total_page}`,
    reply_markup: {
      inline_keyboard : [
        [{text : 'قبلی' , callback_data : 'previous_page'},{text : 'بعدی' , callback_data : 'next_page'}]
      ]
    }
  }
)
state.messageIds.push(result_sendButton.result.message_id)
}

async function sendResultSearch (resultSearch , chat_id)
{
  const stateSearch =customer_searchState.get(chat_id)
  const total_product = await GetCount_search(stateSearch.name,stateSearch.categories);
  stateSearch.total_page = Math.ceil(total_product/3) || 1
  
  for (const product of resultSearch) // {product x}
{
  const result = await API('sendPhoto' ,
    {
      chat_id : chat_id,
      photo : product.photo || DEFAULT_PIC,
      caption : `نام محصول : ${product.name}\n
      قیمت محصول : ${product.price}`,
      reply_markup : {
        inline_keyboard :[
          [{text : 'ثبت سفارش' , callback_data : 'submit_order'}]
        ]
      }
    }
  )
  console.log(result)
  stateSearch.messageIds.push(result.result.message_id)
}
const result_sendButton = await API('sendMessage', 
  {
    chat_id : chat_id,
    text :`صفحه ${stateSearch.page} از ${stateSearch.total_page}`,
    reply_markup: {
      inline_keyboard : [
        [{text : 'قبلی' , callback_data : 'previous_page_search'},{text : 'بعدی' , callback_data : 'next_page_search'}]
      ]
    }
  }
)
stateSearch.messageIds.push(result_sendButton.result.message_id)
 }
