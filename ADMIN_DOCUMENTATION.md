# Admin Role and Functions Documentation

## 🎯 Admin Role Definition

The **Admin** role in SkillSync provides comprehensive system management capabilities with full oversight and control over all platform operations.

### **Admin Credentials**
- **Email**: `admin@skillsync.com`
- **Password**: `admin123`
- **Role**: `admin`
- **Organization**: `global`

---

## 🔐 Admin Permissions & Access

### **System-Wide Access**
- ✅ **Global Visibility**: Access to all data across all organizations
- ✅ **Full CRUD Operations**: Complete control over users, jobs, and applications
- ✅ **System Configuration**: Ability to modify system settings and parameters
- ✅ **Analytics & Reporting**: Access to comprehensive system analytics

### **Elevated Privileges**
- ✅ **User Management**: Create, update, delete, and manage all user accounts
- ✅ **Job Oversight**: View and manage all job postings across organizations
- ✅ **Application Control**: Override and manage any application status
- ✅ **System Statistics**: Real-time monitoring of platform metrics

---

## 🛠️ Admin Functions

### **1. User Management**

#### **View All Users**
```http
GET /api/admin/users
```
- **Description**: Retrieve all user accounts in the system
- **Access**: Admin only
- **Returns**: Array of user objects (excluding password hashes)

#### **Create User**
```http
POST /api/admin/users
```
- **Description**: Create new user accounts with any role
- **Body**: 
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com", 
    "password": "password123",
    "role": "recruiter",
    "organizationId": "company.com"
  }
  ```

#### **Update User**
```http
PUT /api/admin/users/:id
```
- **Description**: Modify existing user accounts
- **Body**: Update any user fields (name, email, role, organization)

#### **Delete User**
```http
DELETE /api/admin/users/:id
```
- **Description**: Remove user accounts and associated data
- **Cascade**: Automatically deletes user's applications and jobs

#### **Toggle User Status**
```http
PATCH /api/admin/users/:id/toggle-status
```
- **Description**: Activate/deactivate user accounts
- **Security**: Cannot disable own admin account

---

### **2. System Analytics**

#### **Get System Statistics**
```http
GET /api/admin/stats
```
- **Description**: Comprehensive system metrics
- **Returns**:
  ```json
  {
    "users": {
      "total": 27,
      "candidates": 15,
      "recruiters": 9,
      "admins": 3
    },
    "jobs": {
      "total": 9,
      "open": 9
    },
    "applications": {
      "total": 20,
      "hired": 2,
      "avgMatchScore": 85
    }
  }
  ```

---

### **3. Job Management**

#### **Global Job Access**
- ✅ View all job postings across all organizations
- ✅ Create jobs for any organization
- ✅ Edit/Update any job posting
- ✅ Delete jobs (with confirmation)
- ✅ View application statistics per job

#### **Job Oversight Dashboard**
- **Total Jobs**: System-wide job count
- **Open Positions**: Active job postings
- **Application Rates**: Jobs vs applications ratio
- **Performance Metrics**: Job effectiveness analytics

---

### **4. Application Management**

#### **Application Control**
- ✅ View all applications across the system
- ✅ Override application status changes
- ✅ Bulk application status updates
- ✅ Application analytics and reporting
- ✅ Resume access and management

#### **Application Workflow**
- **Screening**: Admin can screen any application
- **Shortlisting**: Override recruiter decisions
- **Hiring**: Final approval on hires
- **Rejection**: System-wide rejection capability

---

## 📊 Admin Dashboard Features

### **Overview Tab**
- **System Statistics**: Real-time platform metrics
- **User Distribution**: Role-based user analytics
- **Activity Monitoring**: Recent platform activities
- **Quick Actions**: Direct access to common tasks

### **User Management Tab**
- **User Directory**: Complete user listing
- **Role Management**: Assign/change user roles
- **Status Control**: Activate/deactivate accounts
- **Bulk Operations**: Mass user actions

### **Jobs Tab**
- **Job Creation**: Post new job listings
- **Job Oversight**: Monitor all job postings
- **Performance Analytics**: Job effectiveness metrics
- **Application Tracking**: Per-job application stats

### **Applications Tab**
- **Application Pipeline**: View all applications
- **Status Management**: Update application statuses
- **Bulk Actions**: Mass status changes
- **Analytics**: Application funnel metrics

### **Analytics Tab**
- **Visual Reports**: Charts and graphs
- **Trend Analysis**: Platform usage trends
- **Performance Metrics**: System performance data
- **Export Data**: Download reports

---

## 🔒 Security Features

### **Access Control**
- **Role-Based Access**: Strict role enforcement
- **Organization Isolation**: Data segregation by org
- **Authentication Required**: All admin functions need login
- **Session Management**: Secure token-based authentication

### **Audit Trail**
- **Action Logging**: All admin actions are logged
- **Change Tracking**: Who changed what and when
- **Security Events**: Failed access attempts logged
- **Data Integrity**: Prevents unauthorized modifications

### **Safety Mechanisms**
- **Self-Protection**: Cannot delete own admin account
- **Confirmation Required**: Destructive actions need confirmation
- **Rollback Capability**: Can undo certain changes
- **Data Validation**: Input validation and sanitization

---

## 🚀 Admin API Endpoints

### **Authentication**
```http
POST /api/auth/login
# Body: { "email": "admin@skillsync.com", "password": "admin123" }
```

### **User Management**
```http
GET    /api/admin/users           # List all users
POST   /api/admin/users           # Create user
PUT    /api/admin/users/:id       # Update user
DELETE /api/admin/users/:id       # Delete user
PATCH  /api/admin/users/:id/toggle-status # Toggle status
```

### **System Stats**
```http
GET /api/admin/stats              # System statistics
```

### **Existing Admin Access**
```http
# All recruiter endpoints are available to admin
GET /api/jobs                    # All jobs (global access)
GET /api/applications/all         # All applications
PATCH /api/applications/:id/status # Update any application
```

---

## 🎨 Admin UI Features

### **Navigation**
- **Admin Tab**: Only visible to admin users
- **Role-Based UI**: Different interface for admins
- **Quick Access**: Direct links to admin functions
- **Contextual Actions**: Relevant actions per section

### **Visual Indicators**
- **Admin Badge**: Red badge showing ADMIN role
- **Enhanced Permissions**: Visual cues for elevated access
- **Global Scope**: Indicators for system-wide access
- **Security Warnings**: Important action confirmations

### **User Experience**
- **Professional Interface**: Clean, modern admin dashboard
- **Responsive Design**: Works on all devices
- **Real-Time Updates**: Live data refresh
- **Intuitive Navigation**: Easy-to-use interface

---

## 📈 Admin Capabilities Summary

| Function | Description | Access Level |
|----------|-------------|-------------|
| **User Management** | Create, edit, delete users | 🔴 Full |
| **Job Oversight** | Manage all job postings | 🔴 Full |
| **Application Control** | Override application decisions | 🔴 Full |
| **System Analytics** | View comprehensive metrics | 🔴 Full |
| **Configuration** | Modify system settings | 🔴 Full |
| **Audit & Security** | Monitor and secure platform | 🔴 Full |

---

## 🔧 Setup & Access

### **Quick Start**
1. **Login**: `admin@skillsync.com` / `admin123`
2. **Navigate**: Dashboard → Admin tab
3. **Explore**: Overview → Users → Jobs → Applications → Analytics
4. **Manage**: Use the interface to manage the system

### **Admin Setup**
```bash
# Create admin user (one-time setup)
POST http://localhost:5000/api/admin/setup
```

### **Access Verification**
```bash
# Test admin access
curl -H "Authorization: Bearer <admin-token>" \
     http://localhost:5000/api/admin/stats
```

---

## 🎯 Best Practices

### **Security**
- ✅ Use strong passwords
- ✅ Regular admin account audits
- ✅ Monitor admin activity logs
- ✅ Limit admin account count

### **Operations**
- ✅ Backup before major changes
- ✅ Test changes in non-production
- ✅ Document system modifications
- ✅ Regular system maintenance

### **User Management**
- ✅ Verify user identities
- ✅ Assign appropriate roles
- ✅ Monitor user activity
- ✅ Regular access reviews

---

## 📞 Support & Troubleshooting

### **Common Issues**
- **Access Denied**: Check admin credentials
- **Missing Data**: Verify database connectivity
- **Slow Performance**: Check system resources
- **Permission Errors**: Verify role assignments

### **Debug Information**
- **Server Logs**: Check admin action logs
- **Database**: Verify admin user exists
- **Network**: Check API connectivity
- **Browser**: Clear cache and cookies

---

**The Admin role provides complete system control with professional management capabilities for the SkillSync platform.**
