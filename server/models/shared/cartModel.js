const mongoose = require("mongoose");
const cartItemSchema = new mongoose.Schema({
 product:{type:mongoose.Schema.Types.ObjectId,ref:"Product",required:true}, name:{type:String,required:true}, image:{type:String,default:""},
 size:{type:String,required:true,trim:true}, additionalOptions:{type:[{name:String,price:Number}],default:[]},
 price:{type:Number,required:true,min:0}, quantity:{type:Number,required:true,min:1,default:1}
},{timestamps:true});
const cartSchema = new mongoose.Schema({customer:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,unique:true},items:[cartItemSchema]},{timestamps:true});
module.exports=mongoose.model("Cart",cartSchema);