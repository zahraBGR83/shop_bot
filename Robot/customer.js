

import {API} from './API.js'
import { GetProducts } from '../models/product.js';
const customer_state = new Map();
    
export async function customerPannel(update){

    const msg = update.message;
    const callback = update.callback_query;
    const chat_id = update.message?.chat.id ?? update.callback_query?.message.chat.id
    if(!customer_state.has(chat_id)){
      customer_state.set(chat_id,{
      categories :'',
      page : 1
    })
    }
    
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
            console.log(res_start)
            break;
          }
          case 'سلام':
            {
              const res_hi = await API ('sendMessage',{
                chat_id : chat_id,
                text : `سلام *${msg.from.first_name}* `,
              })
              console.log(res_hi)
              break;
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
    case 'search':
      {
        break;
      }
    case 'admin_call':
      {
        break;
      }
    case 'phone':
      {
        state.categories ='phone'
        state.page = 1
        const phone_products = await GetProducts(state.categories,state.page);
        console.log(phone_products)
        
        break;
      }
    case 'laptop' :
      {
        state.categories ='laptop'
        state.page = 1
        const laptop_products = await GetProducts(state.categories,state.page);
        console.log(laptop_products)
        break;
      }
    case 'extra' : 
      {
        state.categories ='extra'
        state.page = 1
        const extra_products = await GetProducts(state.categories,state.page);
        console.log(extra_products)
        break;
      }
    case 'headphone':
      {
        state.categories ='headphone'
        state.page = 1
        const headphone_products = await GetProducts(state.categories,state.page);
        console.log(headphone_products)
        
        break;
      }
  }
}


