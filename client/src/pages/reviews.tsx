import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { mockReviews, mockVendors } from "@/lib/mockData";
import { Star, ThumbsUp, Flag, MessageSquare, CheckCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function ReviewsPage() {
  const { toast } = useToast();
  const [reviews, setReviews] = useState(mockReviews);
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmitReview = () => {
    if (!newReview || rating === 0) return;
    
    const review = {
      id: `r${reviews.length + 1}`,
      vendorId: "v1",
      customerId: "u1",
      customerName: "Priya Sharma", // Mock current user
      rating: rating,
      text: newReview,
      date: new Date().toISOString().split('T')[0]
    };

    setReviews([review, ...reviews]);
    setNewReview("");
    setRating(0);
    
    toast({
      title: "Review Submitted",
      description: "Thank you for your feedback! It will be visible after moderation.",
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="font-serif text-3xl font-bold mb-2">Luxe Aura Spa Reviews</h1>
        <div className="flex items-center gap-2 mb-8">
           <div className="flex text-amber-400">
             {[1,2,3,4,5].map(i => <Star key={i} className="w-5 h-5 fill-current" />)}
           </div>
           <span className="font-bold text-lg">4.8</span>
           <span className="text-muted-foreground">({reviews.length} reviews)</span>
        </div>

        {/* Write a Review Section */}
        <Card className="mb-10 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Write a Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="focus:outline-none transition-transform hover:scale-110"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= (hoverRating || rating)
                          ? "text-amber-400 fill-current"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
              
              <Textarea 
                placeholder="Share your experience with this salon..." 
                className="min-h-[100px] bg-background"
                value={newReview}
                onChange={(e) => setNewReview(e.target.value)}
              />
              
              <div className="flex justify-between items-center">
                 <p className="text-xs text-muted-foreground flex items-center gap-1">
                   <CheckCircle className="w-3 h-3" /> Verified Booking required to post
                 </p>
                 <Button onClick={handleSubmitReview} disabled={!newReview || rating === 0}>
                   Submit Review
                 </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reviews List */}
        <div className="space-y-6">
          {reviews.map((review) => (
            <Card key={review.id} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3">
                    <Avatar>
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${review.customerName}`} />
                      <AvatarFallback>{review.customerName[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-bold">{review.customerName}</h4>
                      <div className="flex items-center gap-2">
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-muted-foreground/30'}`} 
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">{review.date}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs font-normal">Verified Visit</Badge>
                </div>

                <p className="text-muted-foreground mb-4 leading-relaxed">
                  "{review.text}"
                </p>

                <div className="flex items-center gap-4 pt-4 border-t mt-4">
                   <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground h-auto p-0 gap-1">
                     <ThumbsUp className="w-4 h-4" /> Helpful
                   </Button>
                   <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground h-auto p-0 gap-1">
                     <MessageSquare className="w-4 h-4" /> Reply
                   </Button>
                   <div className="flex-1" />
                   <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive h-auto p-0 gap-1">
                     <Flag className="w-4 h-4" /> Report
                   </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
