import React from 'react';
import { useAppContext } from '@/context/AppContext';
import { Bell, Check, Info, AlertTriangle, X, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function NotificationsPage() {
  const { notifications, markNotificationRead, clearNotifications } = useAppContext();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return <Check className="h-5 w-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'error': return <X className="h-5 w-5 text-red-500" />;
      default: return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const sortedNotifications = [...notifications].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">التنبيهات</h1>
          <p className="text-zinc-500 dark:text-zinc-400">إدارة كافة التنبيهات والإشعارات الخاصة بك</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => sortedNotifications.forEach(n => !n.read && markNotificationRead(n.id))}
            disabled={!notifications.some(n => !n.read)}
            className="rounded-xl"
          >
            <CheckCircle2 className="h-4 w-4 ml-2" />
            تحديد الكل كمقروء
          </Button>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={clearNotifications}
            disabled={notifications.length === 0}
            className="rounded-xl"
          >
            <Trash2 className="h-4 w-4 ml-2" />
            مسح الكل
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
        {notifications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="h-16 w-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="h-8 w-8 text-zinc-400" />
            </div>
            <h3 className="text-lg font-medium text-zinc-900 dark:text-white">لا توجد تنبيهات</h3>
            <p className="text-zinc-500 dark:text-zinc-400">ستظهر التنبيهات الجديدة هنا عندما تصلك</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            <AnimatePresence initial={false}>
              {sortedNotifications.map((notif) => (
                <motion.div 
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={cn(
                    "p-6 transition-colors flex gap-4 items-start group",
                    !notif.read ? "bg-violet-50/30 dark:bg-violet-900/5" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-xl shrink-0",
                    notif.type === 'success' ? "bg-emerald-50 dark:bg-emerald-900/20" :
                    notif.type === 'warning' ? "bg-amber-50 dark:bg-amber-900/20" :
                    notif.type === 'error' ? "bg-red-50 dark:bg-red-900/20" :
                    "bg-blue-50 dark:bg-blue-900/20"
                  )}>
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-base font-semibold text-zinc-900 dark:text-white">{notif.title}</h4>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">
                        {new Date(notif.date).toLocaleDateString('ar-LY', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{notif.message}</p>
                    {!notif.read && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => markNotificationRead(notif.id)}
                        className="p-0 h-auto mt-2 text-violet-600 dark:text-violet-400"
                      >
                        تحديد كمقروء
                      </Button>
                    )}
                  </div>
                  {!notif.read && (
                    <div className="h-2.5 w-2.5 rounded-full bg-violet-600 mt-2 shrink-0 shadow-sm shadow-violet-600/50" />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
