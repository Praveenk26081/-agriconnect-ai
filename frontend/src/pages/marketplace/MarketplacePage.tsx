import React, { useState } from 'react';
import {
  Store,
  Search,
  Filter,
  Star,
  CheckCircle,
  ShoppingBag,
  Heart,
  ShieldCheck,
  Tag,
  MapPin,
  X,
  Plus,
  Minus,
  Tractor,
  Phone,
  MessageSquare,
  CreditCard,
  Sparkles,
  Radio,
  Gavel,
  Truck,
  ArrowRight,
} from 'lucide-react';
import { GlassCard } from '../../components/ui/GlassCard';
import { MarketplaceProduct, Order } from '../../types';
import { useAuth } from '../../context/AuthContext';

export interface CartItem {
  product: MarketplaceProduct;
  quantity: number;
}

export const MarketplacePage: React.FC = () => {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState(50);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [orderSuccess, setOrderSuccess] = useState<Order | null>(null);

  // Products Database
  const [products] = useState<MarketplaceProduct[]>([
    {
      id: '30000000-0000-0000-0000-000000000001',
      seller_id: '00000000-0000-0000-0000-000000000001',
      seller_name: 'Rajesh Patel (Ludhiana Organic Farm)',
      title: 'Certified Organic Sharbati Wheat',
      category: 'direct_farmer',
      description: 'Grade-A 100% naturally grown Sharbati Wheat, chemical-free and moisture tested (11.5%). Direct from field harvest.',
      price_per_unit: 42.0,
      unit: 'kg',
      quantity_available: 4500,
      location_district: 'Ludhiana',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
      is_organic: true,
      is_verified_seller: true,
      harvest_date: '15-Apr-2026',
      rating: 4.9,
    },
    {
      id: '30000000-0000-0000-0000-000000000002',
      seller_id: '00000000-0000-0000-0000-000000000001',
      seller_name: 'Green Horizon Farm',
      title: 'Fresh Harvest Vine Tomatoes',
      category: 'direct_farmer',
      description: 'Firm, juicy, naturally ripened farm tomatoes harvested daily. Zero cold-storage preservatives.',
      price_per_unit: 28.0,
      unit: 'kg',
      quantity_available: 1200,
      location_district: 'Ludhiana',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
      is_organic: true,
      is_verified_seller: true,
      harvest_date: 'Daily Harvest',
      rating: 4.8,
    },
    {
      id: '30000000-0000-0000-0000-000000000003',
      seller_id: '00000000-0000-0000-0000-000000000002',
      seller_name: 'Karnal Agri Seeds & Inputs',
      title: 'Pusa Basmati 1121 Certified Seed (10kg)',
      category: 'seeds',
      description: 'Certified pedigree high-yielding seed batch with 98% germination guarantee and fungicide pre-treatment.',
      price_per_unit: 850.0,
      unit: 'bag',
      quantity_available: 240,
      location_district: 'Karnal',
      location_state: 'Haryana',
      image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
      is_organic: false,
      is_verified_seller: true,
      rating: 4.9,
    },
    {
      id: '30000000-0000-0000-0000-000000000004',
      seller_id: '00000000-0000-0000-0000-000000000003',
      seller_name: 'Bio-Neem Agri Organics',
      title: 'Cold-Pressed Neem Cake Fertilizer (50kg)',
      category: 'fertilizers',
      description: '100% pure organic neem cake with high Azadirachtin content for natural nematode and root-pest protection.',
      price_per_unit: 1450.0,
      unit: 'bag',
      quantity_available: 180,
      location_district: 'Bathinda',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
      is_organic: true,
      is_verified_seller: true,
      rating: 4.75,
    },
    {
      id: '30000000-0000-0000-0000-000000000005',
      seller_id: '00000000-0000-0000-0000-000000000004',
      seller_name: 'Punjab Dairy & Livestock Farm',
      title: 'High-Yield Murrah Buffalo (Second Lactation)',
      category: 'livestock',
      description: 'Healthy vaccinated Murrah breed buffalo yielding 16-18 Litres/day. Veterinary certificate & pedigree papers included.',
      price_per_unit: 85000.0,
      unit: 'animal',
      quantity_available: 3,
      location_district: 'Sangrur',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
      is_organic: false,
      is_verified_seller: true,
      rating: 4.95,
    },
    {
      id: '30000000-0000-0000-0000-000000000006',
      seller_id: '00000000-0000-0000-0000-000000000005',
      seller_name: 'Kisan Solar & Drip Machinery',
      title: 'Automated 1-Acre Drip Irrigation Kit',
      category: 'equipment',
      description: 'Complete 16mm inline lateral kit with disk filters, venturi injector, and pressure gauges. KUSUM subsidy eligible.',
      price_per_unit: 18500.0,
      unit: 'kit',
      quantity_available: 45,
      location_district: 'Patiala',
      location_state: 'Punjab',
      image_url: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80',
      is_organic: false,
      is_verified_seller: true,
      rating: 4.85,
    },
  ]);

  const categories = [
    { key: 'all', label: 'All Listings' },
    { key: 'direct_farmer', label: '🌾 Buy Direct From Farmers', highlight: true },
    { key: 'seeds', label: 'Seeds & Seedlings' },
    { key: 'fertilizers', label: 'Fertilizers & Bio-Inputs' },
    { key: 'livestock', label: '🐄 Livestock Marketplace' },
    { key: 'equipment', label: 'Machinery & Tools' },
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.seller_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const addToCart = (product: MarketplaceProduct) => {
    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      setCart(cart.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const cartTotalAmount = cart.reduce((sum, item) => sum + item.product.price_per_unit * item.quantity, 0);

  const handleCheckout = () => {
    const newOrder: Order = {
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      buyer_id: user?.id || 'u1',
      buyer_name: user?.full_name || 'Anita Sharma (Buyer)',
      total_amount: selectedProduct ? selectedProduct.price_per_unit * orderQuantity : cartTotalAmount,
      status: 'confirmed',
      shipping_address: 'Village GT Road, Samrala, Ludhiana, Punjab - 141114',
      payment_status: 'SUCCESS',
      created_at: new Date().toISOString(),
    };
    setOrderSuccess(newOrder);
    setCart([]);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-emerald-900/10">
        <div>
          <div className="flex items-center space-x-2">
            <Store className="w-6 h-6 text-[#2E7D32]" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#263238]">
              Agriculture Marketplace & Direct Farmer Sales
            </h1>
          </div>
          <p className="text-xs text-[#546E7A] mt-1 font-medium">
            Direct farmer-to-buyer trade, certified inputs, livestock auctions & machinery with zero middleman markup
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCartDrawerOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center space-x-2 transition-all relative"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>My Cart ({cart.reduce((a, b) => a + b.quantity, 0)})</span>
            {cart.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 absolute top-1 right-1 animate-ping"></span>
            )}
          </button>
        </div>
      </div>

      {/* Direct Farmer Sale Highlight Banner (Section 23) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#E8F5E9] via-[#F1F8E9] to-[#E8F5E9] border border-[#2E7D32]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#2E7D32] text-white">
            100% Direct Farmer Trade
          </span>
          <h3 className="text-base font-black text-[#1B5E20]">
            Buy Direct From Farmlands • Zero Intermediary Commission
          </h3>
          <p className="text-xs text-[#263238]">
            Connect directly with verified farmers. Transparent pricing, verified crop records & UPI escrow protection.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSelectedCategory('direct_farmer')}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm whitespace-nowrap"
          >
            Filter Direct Farmer Crops
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#546E7A]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wheat, basmati rice, organic tomatoes, seeds, buffaloes, drip kits..."
            className="w-full bg-white border border-emerald-900/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#263238] placeholder-[#546E7A] focus:outline-none focus:border-[#2E7D32] focus:ring-1 focus:ring-[#2E7D32] shadow-xs"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setSelectedCategory(c.key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === c.key
                  ? 'bg-[#2E7D32] text-white shadow-sm font-bold'
                  : c.highlight
                  ? 'bg-[#FFF8E1] text-[#6D4C41] border border-[#F9A825]/40 hover:bg-[#FFF8E1]/80'
                  : 'bg-white text-[#546E7A] border border-emerald-900/15 hover:bg-[#E8F5E9] hover:text-[#1B5E20]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl border border-emerald-900/15 overflow-hidden shadow-sm hover:border-[#2E7D32]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
          >
            {/* Image Banner */}
            <div className="relative h-48 w-full bg-stone-100 overflow-hidden">
              <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
              {product.is_organic && (
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#2E7D32] text-white flex items-center space-x-1 shadow">
                  <ShieldCheck className="w-3 h-3" />
                  <span>100% Organic</span>
                </span>
              )}
              <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-white/90 text-[#263238] shadow">
                Stock: {product.quantity_available} {product.unit}s
              </span>
            </div>

            {/* Content Details */}
            <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#546E7A]">
                  <span className="font-semibold text-[#2E7D32] flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{product.seller_name}</span>
                  </span>
                  <span className="flex items-center font-bold text-[#F9A825]">
                    <Star className="w-3.5 h-3.5 fill-[#F9A825] mr-0.5" />
                    {product.rating}
                  </span>
                </div>

                <h3 className="text-base font-black text-[#263238] line-clamp-1">{product.title}</h3>
                <p className="text-xs text-[#546E7A] line-clamp-2 leading-relaxed">{product.description}</p>

                <p className="text-[11px] text-[#546E7A] flex items-center space-x-1 pt-1">
                  <MapPin className="w-3 h-3 text-[#2E7D32]" />
                  <span>{product.location_district || 'Ludhiana'}, {product.location_state}</span>
                  {product.harvest_date && (
                    <>
                      <span>•</span>
                      <span className="text-[#2E7D32] font-semibold">{product.harvest_date}</span>
                    </>
                  )}
                </p>
              </div>

              {/* Price & Action Buttons */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <span className="text-xl font-black text-[#2E7D32]">₹{product.price_per_unit.toLocaleString()}</span>
                  <span className="text-xs text-[#546E7A]"> / {product.unit}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => addToCart(product)}
                    className="p-2 rounded-xl text-[#2E7D32] bg-[#E8F5E9] hover:bg-[#E8F5E9]/80 transition-colors"
                    title="Add to Cart"
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedProduct(product);
                      setOrderModalOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-xs"
                  >
                    Direct Buy
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full p-6 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right">
            <div>
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="text-base font-black text-[#263238] flex items-center space-x-2">
                  <ShoppingBag className="w-5 h-5 text-[#2E7D32]" />
                  <span>Your Produce Cart</span>
                </h3>
                <button onClick={() => setCartDrawerOpen(false)} className="p-1 text-[#546E7A] hover:bg-stone-100 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cart.length > 0 ? (
                <div className="divide-y divide-stone-100 my-4 max-h-[60vh] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <h4 className="font-bold text-[#263238]">{item.product.title}</h4>
                        <p className="text-[#546E7A]">₹{item.product.price_per_unit} / {item.product.unit}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => updateCartQty(item.product.id, -1)}
                          className="p-1 rounded-lg bg-stone-100 text-[#263238]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-[#263238] px-2">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(item.product.id, 1)}
                          className="p-1 rounded-lg bg-stone-100 text-[#263238]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-[#546E7A]">
                  <ShoppingBag className="w-12 h-12 text-[#2E7D32] mx-auto opacity-50 mb-2" />
                  <p className="text-xs">Your cart is empty. Add crops or farm supplies!</p>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-stone-100 pt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-[#546E7A]">Total Amount:</span>
                  <span className="text-xl font-black text-[#2E7D32]">₹{cartTotalAmount.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => {
                    setCartDrawerOpen(false);
                    handleCheckout();
                    setOrderModalOpen(true);
                  }}
                  className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm flex items-center justify-center space-x-2"
                >
                  <span>Proceed to Escrow Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order & Mock Payment Modal */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-emerald-900/20 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-black text-[#263238]">
                {orderSuccess ? 'Order Confirmation' : 'Direct Produce Purchase'}
              </h3>
              <button
                onClick={() => {
                  setOrderModalOpen(false);
                  setOrderSuccess(null);
                  setSelectedProduct(null);
                }}
                className="text-[#546E7A] hover:bg-stone-100 p-1 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!orderSuccess && selectedProduct ? (
              <div className="space-y-4 text-xs">
                <div className="p-3 rounded-xl bg-[#FFFDF7] border border-stone-200 space-y-1">
                  <span className="font-bold text-[#263238]">{selectedProduct.title}</span>
                  <p className="text-[#546E7A]">{selectedProduct.seller_name}</p>
                  <p className="font-black text-[#2E7D32]">₹{selectedProduct.price_per_unit} / {selectedProduct.unit}</p>
                </div>

                <div>
                  <label className="block font-semibold text-[#546E7A] mb-1">
                    Select Quantity ({selectedProduct.unit}s)
                  </label>
                  <input
                    type="number"
                    value={orderQuantity}
                    onChange={(e) => setOrderQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-[#FFFDF7] border border-stone-200 rounded-xl px-3 py-2 text-xs font-bold text-[#263238]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#546E7A] mb-1">Choose Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'upi', label: 'UPI / QR' },
                      { key: 'card', label: 'NetBanking' },
                      { key: 'cod', label: 'Mandi COD' },
                    ].map((m) => (
                      <button
                        key={m.key}
                        onClick={() => setPaymentMethod(m.key as any)}
                        className={`p-2 rounded-xl text-[11px] font-bold border transition-all ${
                          paymentMethod === m.key
                            ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                            : 'bg-stone-50 text-[#263238] border-stone-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#E8F5E9] text-[11px] text-[#1B5E20] font-medium border border-[#2E7D32]/25 flex items-center justify-between">
                  <span>Total Escrow Amount:</span>
                  <span className="text-base font-black text-[#1B5E20]">
                    ₹{(selectedProduct.price_per_unit * orderQuantity).toLocaleString()}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full py-3 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20] shadow-sm"
                >
                  Confirm & Pay via AgriConnect Escrow
                </button>
              </div>
            ) : orderSuccess ? (
              <div className="text-center py-4 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center mx-auto">
                  <CheckCircle className="w-7 h-7" />
                </div>
                <h4 className="text-base font-black text-[#263238]">Order Placed Successfully!</h4>
                <p className="text-xs text-[#546E7A]">
                  Order <strong>#{orderSuccess.id}</strong> has been secured in escrow. Seller has been notified for transport dispatch.
                </p>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-left space-y-1">
                  <p><strong>Total Paid:</strong> ₹{orderSuccess.total_amount.toLocaleString()}</p>
                  <p><strong>Delivery:</strong> {orderSuccess.shipping_address}</p>
                  <p><strong>Status:</strong> Escrow Locked (Payment Protected)</p>
                </div>
                <button
                  onClick={() => {
                    setOrderModalOpen(false);
                    setOrderSuccess(null);
                    setSelectedProduct(null);
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#2E7D32] hover:bg-[#1B5E20]"
                >
                  Done
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
