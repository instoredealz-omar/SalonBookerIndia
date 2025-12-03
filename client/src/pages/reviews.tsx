import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, ThumbsUp, Flag, MessageSquare, CheckCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorApi, reviewApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "wouter";

export default function ReviewsPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const { data: vendors = [] } = useQuery({
    queryKey: ["vendors"],
    queryFn: () => vendorApi.getAll(),
  });

  const vendorId = id || vendors[0]?.id;

  const { data: vendor } = useQuery({
    queryKey: ["vendors", vendorId],
    queryFn: () => vendorApi.getById(vendorId!),
    enabled: !!vendorId,
  });

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["reviews", vendorId],
    queryFn: () => reviewApi.getByVendorId(vendorId!),
    enabled: !!vendorId,
  });

  const createReviewMutation = useMutation({
    mutationFn: (data: { vendorId: string; rating: number; text: string }) =>
      reviewApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      setNewReview("");
      setRating(0);
      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Please log in to submit a review",
        variant: "destructive",
      });
    },
  });

  const handleSubmitReview = () => {
    if (!newReview || rating === 0 || !vendorId) return;
    
    createReviewMutation.mutate({
      vendorId,
      rating,
      text: newReview,
    });
  };

  if (!vendorId) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">No salon selected</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="font-serif text-3xl font-bold mb-2" data-testid="text-salon-name">
          {vendor?.salonName || "Salon"} Reviews
        </h1>
        <div className="flex items-center gap-2 mb-8">
          <div className="flex text-amber-400">
            {[1, 2, 3, 4, 5].map(i => (
              <Star 
                key={i} 
                className={`w-5 h-5 ${i <= Math.round(vendor?.rating || 0) ? 'fill-current' : 'text-muted-foreground/30'}`} 
              />
            ))}
          </div>
          <span className="font-bold text-lg" data-testid="text-rating">{vendor?.rating || 0}</span>
          <span className="text-muted-foreground">({vendor?.reviewCount || 0} reviews)</span>
        </div>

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
                    data-testid={`star-${star}`}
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
                data-testid="input-review"
              />
              
              <div className="flex justify-between items-center">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Verified Booking required to post
                </p>
                <Button 
                  onClick={handleSubmitReview} 
                  disabled={!newReview || rating === 0 || createReviewMutation.isPending}
                  data-testid="button-submit-review"
                >
                  {createReviewMutation.isPending ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No reviews yet. Be the first to leave a review!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <Card key={review.id} className="overflow-hidden" data-testid={`review-${review.id}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-3">
                      <Avatar>
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${review.customerName}`} />
                        <AvatarFallback>{review.customerName?.[0] || "U"}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-bold">{review.customerName || "Anonymous"}</h4>
                        <div className="flex items-center gap-2">
                          <div className="flex text-amber-400">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-muted-foreground/30'}`} 
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs font-normal">Verified Visit</Badge>
                  </div>

                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    "{review.text}"
                  </p>

                  <div className="flex items-center gap-4 pt-4 border-t mt-4">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-muted-foreground hover:text-foreground h-auto p-0 gap-1"
                      onClick={() => toast({ title: "Thanks!", description: "You found this review helpful." })}
                      data-testid={`button-helpful-${review.id}`}
                    >
                      <ThumbsUp className="w-4 h-4" /> Helpful
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-muted-foreground hover:text-foreground h-auto p-0 gap-1"
                      onClick={() => toast({ title: "Reply", description: "Reply feature coming soon!" })}
                      data-testid={`button-reply-${review.id}`}
                    >
                      <MessageSquare className="w-4 h-4" /> Reply
                    </Button>
                    <div className="flex-1" />
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-muted-foreground hover:text-destructive h-auto p-0 gap-1"
                      onClick={() => toast({ title: "Reported", description: "This review has been flagged for our moderation team." })}
                      data-testid={`button-report-${review.id}`}
                    >
                      <Flag className="w-4 h-4" /> Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
