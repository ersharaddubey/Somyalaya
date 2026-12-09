const crypto=require("crypto");
const Razorpay=require("razorpay");
const Order=require("../../models/shared/orderModel");
const Product=require("../../models/shared/productModel");
const Cart=require("../../models/shared/cartModel");
const Cashfree=require("../../config/cashfreeConfig");
const razorpay=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID||"dummy_key_id",key_secret:process.env.RAZORPAY_KEY_SECRET||"dummy_key_secret"});
const SHIPPING_FEE=0;
const resolveItem=async cartItem=>{
 const product=await Product.findOne({_id:cartItem.product,isActive:true});
 if(!product)throw new Error(`${cartItem.name} ab available nahi hai`);
 const variant=product.sizes.find(s=>s.size===cartItem.size);
 if(!variant||variant.stock<cartItem.quantity)throw new Error(`${cartItem.name}: selected size ka stock available nahi hai`);
 const selectedNames=(cartItem.additionalOptions||[]).map(o=>o.name);
 const options=selectedNames.map(name=>product.additionalOptions.find(o=>o.name===name)).filter(Boolean);
 if(options.length!==selectedNames.length)throw new Error(`${cartItem.name}: selected add-on ab available nahi hai`);
 const base=variant.discountPrice>0&&variant.discountPrice<variant.price?variant.discountPrice:variant.price;
 return {product:product._id,name:product.name,image:product.images?.[0]||"",size:variant.size,additionalOptions:options,price:base+options.reduce((s,o)=>s+o.price,0),quantity:cartItem.quantity};
};
const finalizePaidOrder=async(order,providerPaymentId)=>{
 const paid=await Order.findOneAndUpdate({_id:order._id,paymentStatus:"pending"},{$set:{paymentStatus:"paid",orderStatus:"confirmed",paidAt:new Date(),...(providerPaymentId?{razorpayPaymentId:providerPaymentId}:{})}},{new:true});
 if(!paid)return Order.findById(order._id);
 for(const item of paid.items){
  const result=await Product.updateOne({_id:item.product,sizes:{$elemMatch:{size:item.size,stock:{$gte:item.quantity}}}},{$inc:{"sizes.$.stock":-item.quantity}});
  if(!result.modifiedCount)console.error("Paid order stock reconciliation required",String(paid._id),String(item.product),item.size);
 }
 await Cart.findOneAndUpdate({customer:paid.customer},{$set:{items:[]}});
 return paid;
};
const placeOrder=async(req,res)=>{try{
 const a=req.body.shippingAddress;
 if(!a||["fullName","phone","addressLine","city","state","pincode"].some(k=>!String(a[k]||"").trim()))return res.status(400).json({success:false,message:"Poora shipping address bharo"});
 const cart=await Cart.findOne({customer:req.user.id});if(!cart?.items?.length)return res.status(400).json({success:false,message:"Cart khaali hai"});
 const items=[];for(const ci of cart.items)items.push(await resolveItem(ci));
 const itemsTotal=items.reduce((s,i)=>s+i.price*i.quantity,0),totalAmount=itemsTotal+SHIPPING_FEE;
 const order=await Order.create({customer:req.user.id,items,shippingAddress:a,itemsTotal,shippingFee:SHIPPING_FEE,totalAmount});
 res.status(201).json({success:true,data:order});
 }catch(e){res.status(400).json({success:false,message:e.message});}};
const createPaymentOrder=async(req,res)=>{try{
 const order=await Order.findOne({_id:req.params.id,customer:req.user.id}).populate("customer","name email phone");
 if(!order)return res.status(404).json({success:false,message:"Order nahi mila"});
 if(order.paymentStatus!=="pending")return res.status(400).json({success:false,message:"Order payment pending nahi hai"});
 const cfOrderId=`dstore_${order._id}_${Date.now()}`;
 const request={order_amount:order.totalAmount,order_currency:"INR",order_id:cfOrderId,customer_details:{customer_id:String(order.customer._id),customer_name:order.customer.name,customer_email:order.customer.email,customer_phone:order.shippingAddress.phone||order.customer.phone||"9999999999"},order_meta:{return_url:`${process.env.CLIENT_URL}/decor-store/order-success?orderId=${order._id}&cf_order_id={order_id}`,notify_url:`${process.env.SERVER_URL}/api/payment/webhook`},order_note:`Payment for Decor Store order ${order.orderNumber}`};
 const response=await Cashfree.PGCreateOrder(request);order.cashfreeOrderId=cfOrderId;await order.save();res.json({success:true,...response.data});
 }catch(e){res.status(500).json({success:false,message:e.response?.data?.message||e.message});}};
const verifyPayment=async(req,res)=>{try{
 const order=await Order.findOne({_id:req.params.id,customer:req.user.id});if(!order)return res.status(404).json({success:false,message:"Order nahi mila"});
 if(!order.cashfreeOrderId)return res.status(400).json({success:false,message:"Payment order create nahi hua tha"});
 const response=await Cashfree.PGFetchOrder(order.cashfreeOrderId),data=response.data;
 if(data.order_status==="PAID"){
  if(data.order_currency!=="INR"||Math.round(Number(data.order_amount)*100)!==Math.round(order.totalAmount*100))return res.status(400).json({success:false,message:"Payment amount/currency mismatch"});
  const updated=await finalizePaidOrder(order);return res.json({success:true,cfStatus:data.order_status,data:updated});
 }
 res.json({success:true,cfStatus:data.order_status,data:order});
 }catch(e){res.status(500).json({success:false,message:e.response?.data?.message||e.message});}};
const createRazorpayOrder=async(req,res)=>{try{
 const order=await Order.findOne({_id:req.params.id,customer:req.user.id});if(!order)return res.status(404).json({success:false,message:"Order nahi mila"});
 if(order.paymentStatus!=="pending")return res.status(400).json({success:false,message:"Order payment pending nahi hai"});
 const rzp=await razorpay.orders.create({amount:Math.round(order.totalAmount*100),currency:"INR",receipt:`dstore_${order._id}`,notes:{orderId:String(order._id),orderNumber:order.orderNumber}});
 order.razorpayOrderId=rzp.id;await order.save();res.json({success:true,orderId:rzp.id,amount:rzp.amount,currency:rzp.currency,orderNumber:order.orderNumber});
 }catch(e){res.status(500).json({success:false,message:e.message});}};
const verifyRazorpayPayment=async(req,res)=>{try{
 const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body;
 if(!razorpay_order_id||!razorpay_payment_id||!razorpay_signature)return res.status(400).json({success:false,message:"Saari payment details do"});
 const order=await Order.findOne({_id:req.params.id,customer:req.user.id});if(!order)return res.status(404).json({success:false,message:"Order nahi mila"});
 if(order.razorpayOrderId!==razorpay_order_id)return res.status(400).json({success:false,message:"Order id mismatch"});
 const secret=process.env.RAZORPAY_KEY_SECRET;if(!secret)return res.status(503).json({success:false,message:"Payment verification is not configured"});
 const expected=crypto.createHmac("sha256",secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest();
 const supplied=Buffer.from(razorpay_signature,"hex");
 if(supplied.length!==expected.length||!crypto.timingSafeEqual(expected,supplied))return res.status(400).json({success:false,message:"Invalid payment signature"});
 const payment=await razorpay.payments.fetch(razorpay_payment_id);
 if(payment.order_id!==razorpay_order_id||payment.status!=="captured"||payment.currency!=="INR"||Number(payment.amount)!==Math.round(order.totalAmount*100))return res.status(400).json({success:false,message:"Payment captured status, amount ya currency verify nahi hui"});
 const updated=await finalizePaidOrder(order,razorpay_payment_id);res.json({success:true,data:updated});
 }catch(e){res.status(500).json({success:false,message:e.error?.description||e.message});}};
const getMyOrders=async(req,res)=>{try{const orders=await Order.find({customer:req.user.id}).sort({createdAt:-1});res.json({success:true,data:orders});}catch(e){res.status(500).json({success:false,message:e.message});}};
const getMyOrderById=async(req,res)=>{try{const order=await Order.findOne({_id:req.params.id,customer:req.user.id});if(!order)return res.status(404).json({success:false,message:"Order nahi mila"});res.json({success:true,data:order});}catch(e){res.status(500).json({success:false,message:e.message});}};
module.exports={placeOrder,createPaymentOrder,verifyPayment,createRazorpayOrder,verifyRazorpayPayment,getMyOrders,getMyOrderById};