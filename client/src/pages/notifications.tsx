import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, Calendar, Star, Info, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useState } from "react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'booking' | 'promo' | 'system' | 'review';
  time: string;
  isRead: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Booking Confirmed',
    message: 'Your appointment for Signature Facial at Luxe Aura Spa has been confirmed for tomorrow at 10:00 AM.',
    type: 'booking',
    time: '2 hours ago',
    isRead: false,
  },
  {
    id: '2',
    title: 'Summer Sale is Live! ☀️',
    message: 'Get flat 20% off on all hair treatments this week. Use code SUMMER20.',
    type: 'promo',
    time: '5 hours ago',
    isRead: false,
  },
  {
    id: '3',
    title: 'How was your visit?',
    message: 'Please rate your experience at The Gent\'s Club to help others.',
    type: 'review',
    time: '1 day ago',
    isRead: true,
  },
  {
    id: '4',
    title: 'Booking Cancelled',
    message: 'Your booking for Manicure has been cancelled as requested.',
    type: 'booking',
    time: '2 days ago',
    isRead: true,
  },
  {
    id: '5',
    title: 'Welcome to BeautifyGo',
    message: 'Thanks for joining! Complete your profile to get personalized recommendations.',
    type: 'system',
    time: '1 week ago',
    isRead: true,
  }
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications);

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'booking': return <Calendar className="w-5 h-5 text-primary" />;
      case 'promo': return <Star className="w-5 h-5 text-amber-500" />;
      case 'review': return <Star className="w-5 h-5 text-blue-500" />;
      default: return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
            Notifications
            {notifications.filter(n => !n.isRead).length > 0 && (
              <Badge variant="default" className="rounded-full h-6 w-6 p-0 flex items-center justify-center text-xs">
                {notifications.filter(n => !n.isRead).length}
              </Badge>
            )}
          </h1>
          <Button variant="ghost" size="sm" onClick={markAllRead} className="text-muted-foreground" data-testid="button-mark-all-read">
            Mark all as read
          </Button>
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="promos">Offers</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[600px] pr-4">
            <TabsContent value="all" className="space-y-4 mt-0">
              {notifications.length === 0 ? (
                <EmptyState />
              ) : (
                notifications.map(notification => (
                  <NotificationItem 
                    key={notification.id} 
                    notification={notification} 
                    icon={getIcon(notification.type)}
                    onDelete={() => deleteNotification(notification.id)}
                  />
                ))
              )}
            </TabsContent>
            
            <TabsContent value="bookings" className="space-y-4 mt-0">
              {notifications.filter(n => n.type === 'booking').map(notification => (
                <NotificationItem 
                  key={notification.id} 
                  notification={notification} 
                  icon={getIcon(notification.type)}
                  onDelete={() => deleteNotification(notification.id)}
                />
              ))}
            </TabsContent>

            <TabsContent value="promos" className="space-y-4 mt-0">
              {notifications.filter(n => n.type === 'promo').map(notification => (
                <NotificationItem 
                  key={notification.id} 
                  notification={notification} 
                  icon={getIcon(notification.type)}
                  onDelete={() => deleteNotification(notification.id)}
                />
              ))}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </div>
    </Layout>
  );
}

function NotificationItem({ notification, icon, onDelete }: { notification: Notification, icon: React.ReactNode, onDelete: () => void }) {
  return (
    <Card className={`group transition-colors ${!notification.isRead ? 'bg-primary/5 border-primary/20' : 'hover:bg-secondary/20'}`} data-testid={`notification-${notification.id}`}>
      <CardContent className="p-4 flex gap-4">
        <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${!notification.isRead ? 'bg-background shadow-sm' : 'bg-muted'}`}>
          {icon}
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex justify-between items-start">
            <h4 className={`text-sm font-semibold ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
              {notification.title}
            </h4>
            <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{notification.time}</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {notification.message}
          </p>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 -mt-1 -mr-1 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive" 
          onClick={onDelete}
          data-testid={`button-delete-notification-${notification.id}`}
        >
          <XCircle className="w-4 h-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
      <Bell className="w-12 h-12 mb-4 opacity-20" />
      <p>No notifications yet</p>
    </div>
  );
}
