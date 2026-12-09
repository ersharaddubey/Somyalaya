const express=require("express");
const router=express.Router();
const Cashfree=require("../../config/cashfreeConfig");
const Invoice=require("../../models/customer/invoiceModel");
const Order=require("../../models/shared/orderModel");
const Product=require("../../models/shared/productModel");
const Cart=require("../../models/shared/cartModel");

router.post("/webhook",async(req,res)=>{
 try{
  const rawBody=Buffer.isBuffer(req.body)?req.body:Buffer.from("");
  if(!rawBody.length)return res.status(400).send("Missing raw webhook body");
  const signature=req.headers["x-webhook-signature"],timestamp=req.headers["x-webhook-timestamp"];
  if(!signature||!timestamp)return res.status(400).send("Missing webhook signature");
  const verified=await Cashfree.PGVerifyWebhookSignature(signature,rawBody.toString("utf8"),timestamp);
  if(verified===false)return res.status(400).send("Invalid signature");
  const payload=JSON.parse(rawBody.toString("utf8"));
  const orderId=payload?.data?.order?.order_id;
  const paymentStatus=payload?.data?.payment?.payment_status;
  if(!orderId)return res.status(400).send("Missing order id");

  const storeOrder=await Order.findOne({cashfreeOrderId:orderId});
  if(storeOrder&&paymentStatus==="SUCCESS"&&storeOrder.paymentStatus==="pending"){
   const eventAmount=payload?.data?.order?.order_amount;
   const eventCurrency=payload?.data?.order?.order_currency;
   if(eventCurrency!=="INR"||Math.round(Number(eventAmount)*100)!==Math.round(storeOrder.totalAmount*100))return res.status(400).send("Payment amount/currency mismatch");
   const paid=await Order.findOneAndUpdate({_id:storeOrder._id,paymentStatus:"pending"},{$set:{paymentStatus:"paid",orderStatus:"confirmed",paidAt:new Date()}},{new:true});
   if(paid){
    for(const item of paid.items){
     const result=await Product.updateOne({_id:item.product,sizes:{$elemMatch:{size:item.size,stock:{$gte:item.quantity}}}},{$inc:{"sizes.$.stock":-item.quantity}});
     if(!result.modifiedCount)console.error("Paid Cashfree order stock reconciliation required",String(paid._id),item.size);
    }
    await Cart.findOneAndUpdate({customer:paid.customer},{$set:{items:[]}});
   }
  }
  const invoice=await Invoice.findOne({cashfreeOrderId:orderId});
  if(invoice&&paymentStatus==="SUCCESS"){
   const eventAmount=payload?.data?.order?.order_amount;
   const eventCurrency=payload?.data?.order?.order_currency;
   if(eventCurrency!=="INR"||Math.round(Number(eventAmount)*100)!==Math.round(invoice.amount*100))return res.status(400).send("Invoice payment amount/currency mismatch");
   if(invoice.status!=="paid"){
    invoice.status="paid";
    invoice.paidAt=new Date();
    invoice.cashfreePaymentId=payload?.data?.payment?.cf_payment_id||invoice.cashfreePaymentId;
    await invoice.save();
   }
  }
  console.log(`Cashfree webhook processed: ${orderId} -> ${paymentStatus}`);
  return res.status(200).send("OK");
 }catch(err){console.error("Cashfree webhook verification/processing failed:",err.message);return res.status(400).send("Invalid webhook");}
});
module.exports=router;
