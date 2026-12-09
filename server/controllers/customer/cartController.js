const mongoose=require("mongoose");
const Cart=require("../../models/shared/cartModel");
const Product=require("../../models/shared/productModel");
const getOrCreateCart=async customerId=>{let cart=await Cart.findOne({customer:customerId});if(!cart)cart=await Cart.create({customer:customerId,items:[]});return cart;};
const getCart=async(req,res)=>{try{res.json({success:true,data:await getOrCreateCart(req.user.id)});}catch(e){res.status(500).json({success:false,message:e.message});}};
const addToCart=async(req,res)=>{try{
 const {productId,quantity,size,additionalOptions=[]}=req.body;
 if(!mongoose.isValidObjectId(productId))return res.status(400).json({success:false,message:"Valid product ID zaroori hai"});
 if(!Number.isInteger(Number(quantity))||Number(quantity)<1)return res.status(400).json({success:false,message:"Invalid quantity"});
 const product=await Product.findOne({_id:productId,isActive:true});if(!product)return res.status(404).json({success:false,message:"Product available nahi hai"});
 const variant=product.sizes.find(s=>s.size===size);if(!variant)return res.status(400).json({success:false,message:"Selected size available nahi hai"});
 const names=[...new Set(Array.isArray(additionalOptions)?additionalOptions:[])];
 const options=names.map(n=>product.additionalOptions.find(o=>o.name===n)).filter(Boolean);
 if(options.length!==names.length)return res.status(400).json({success:false,message:"Invalid add-on option"});
 const qty=Number(quantity);if(qty>variant.stock)return res.status(400).json({success:false,message:"Selected size ka stock available nahi hai"});
 const base=variant.discountPrice>0&&variant.discountPrice<variant.price?variant.discountPrice:variant.price;
 const price=base+options.reduce((t,o)=>t+o.price,0), cart=await getOrCreateCart(req.user.id),key=options.map(o=>o.name).sort().join("|");
 const existing=cart.items.find(i=>i.product.toString()===productId&&i.size===size&&i.additionalOptions.map(o=>o.name).sort().join("|")===key);
 if(existing){if(existing.quantity+qty>variant.stock)return res.status(400).json({success:false,message:"Available stock se zyada quantity nahi le sakte"});existing.quantity+=qty;}
 else cart.items.push({product:product._id,name:product.name,image:product.images?.[0]||"",size,additionalOptions:options,price,quantity:qty});
 await cart.save();res.json({success:true,data:cart});
 }catch(e){res.status(500).json({success:false,message:e.message});}};
const updateCartItem=async(req,res)=>{try{
 const cart=await getOrCreateCart(req.user.id),item=cart.items.id(req.params.itemId);if(!item)return res.status(404).json({success:false,message:"Cart item nahi mila"});
 const qty=Number(req.body.quantity);if(!Number.isInteger(qty))return res.status(400).json({success:false,message:"Invalid quantity"});
 if(qty<=0)cart.items.pull(item._id);else{const p=await Product.findOne({_id:item.product,isActive:true}),v=p?.sizes.find(s=>s.size===item.size);if(!v||qty>v.stock)return res.status(400).json({success:false,message:"Requested quantity ka stock available nahi hai"});item.quantity=qty;}
 await cart.save();res.json({success:true,data:cart});
 }catch(e){res.status(500).json({success:false,message:e.message});}};
const removeCartItem=async(req,res)=>{try{const cart=await getOrCreateCart(req.user.id),item=cart.items.id(req.params.itemId);if(!item)return res.status(404).json({success:false,message:"Cart item nahi mila"});cart.items.pull(item._id);await cart.save();res.json({success:true,data:cart});}catch(e){res.status(500).json({success:false,message:e.message});}};
const clearCart=async(req,res)=>{try{const cart=await getOrCreateCart(req.user.id);cart.items=[];await cart.save();res.json({success:true,data:cart});}catch(e){res.status(500).json({success:false,message:e.message});}};
module.exports={getCart,addToCart,updateCartItem,removeCartItem,clearCart,getOrCreateCart};