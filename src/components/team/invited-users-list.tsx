import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { InvitedUser } from '@/types/user';

interface InvitedUsersListProps {
  users: InvitedUser[];
}

export default function InvitedUsersList({ users }: InvitedUsersListProps) {
  const [sortField, setSortField] = useState<keyof InvitedUser | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: keyof InvitedUser) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (!sortField) return 0;
    
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (sortDirection === 'asc') {
      return aValue < bValue ? -1 : 1;
    } else {
      return aValue > bValue ? -1 : 1;
    }
  });

  return (
    <div className="w-full">
      {/* Table Header */}
      <div className="grid grid-cols-6 gap-4 px-6 py-3 text-sm text-gray-400">
        <button 
          onClick={() => handleSort('firstName')}
          className="flex items-center gap-2 hover:text-white transition-colors"
        >
          User <ChevronDown size={16} />
        </button>
        <button 
          onClick={() => handleSort('email')}
          className="flex items-center gap-2 hover:text-white transition-colors col-span-2"
        >
          Contact <ChevronDown size={16} />
        </button>
        <button 
          onClick={() => handleSort('state')}
          className="flex items-center gap-2 hover:text-white transition-colors"
        >
          Location <ChevronDown size={16} />
        </button>
        <button 
          onClick={() => handleSort('role')}
          className="flex items-center gap-2 hover:text-white transition-colors"
        >
          Role <ChevronDown size={16} />
        </button>
        <button 
          onClick={() => handleSort('status')}
          className="flex items-center gap-2 hover:text-white transition-colors"
        >
          Status <ChevronDown size={16} />
        </button>
      </div>

      {/* Table Body */}
      <div className="space-y-2">
        {sortedUsers.map(user => (
          <div 
            key={user.id}
            className="grid grid-cols-6 gap-4 px-6 py-4 bg-[#1A1A1A] rounded-xl"
          >
            <div className="flex items-center">
              {user.firstName} {user.lastName}
            </div>
            <div className="col-span-2">
              <div>{user.phone}</div>
              <div className="text-sm text-gray-400">{user.email}</div>
            </div>
            <div>{user.state}</div>
            <div>{user.role}</div>
            <div>
              <span className={`px-3 py-1 rounded-full text-sm ${
                user.status === 'Accepted' 
                  ? 'bg-green-500/10 text-green-500'
                  : 'bg-orange-500/10 text-orange-500'
              }`}>
                {user.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 