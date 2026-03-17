# 🏢 WFH Attendance Management System

A comprehensive work-from-home attendance management system with real-time monitoring, shift management, and detailed analytics.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Configuration](#configuration)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The WFH Attendance Management System is a full-stack application designed to streamline remote work attendance tracking. It provides employees with an intuitive interface for clocking in/out and managers with comprehensive monitoring capabilities.

### Key Benefits

- � **Real-time Tracking**: Live attendance monitoring
- 📊 **Analytics**: Detailed attendance reports and insights
- 🔄 **Shift Management**: Flexible shift scheduling and assignment
- 📱 **Responsive**: Works seamlessly on desktop and mobile devices
- 🛡️ **Secure**: JWT-based authentication and role-based access

## ✨ Features

### Employee Features
- **Clock In/Out**: GPS-enabled attendance tracking with photo verification
- **Location Services**: Automatic address detection and mapping
- **Attendance History**: Comprehensive personal attendance records
- **Shift Information**: View assigned shifts and schedules
- **Late Detection**: Automatic late arrival/early departure indicators

### Admin Features
- **Employee Management**: Add, edit, and manage employee profiles
- **Shift Assignment**: Create and assign shifts to employees
- **Real-time Monitoring**: Live dashboard of all attendance activities
- **Advanced Search**: Filter and search attendance records
- **Bulk Operations**: Assign multiple employees to shifts simultaneously

### System Features
- **Role-based Access**: Employee and admin permission levels
- **Data Persistence**: Secure database storage with TypeORM
- **API Documentation**: Comprehensive REST API with Swagger
- **Error Handling**: Robust error management and user feedback
- **Toast Notifications**: Real-time user feedback system


### Data Flow

1. **Employee Authentication**: JWT tokens for secure API access
2. **Location Detection**: Browser GPS API → OpenStreetMap reverse geocoding
3. **Photo Upload**: File storage with path references in database
4. **Shift Validation**: Real-time shift status checking
5. **Attendance Records**: Comprehensive audit trail with metadata

## 📁 Project Structure

```
absent-wfh-app/
├── attendance-app/                 # Employee frontend
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   ├── pages/                  # Page components
│   │   ├── types/                  # TypeScript interfaces
│   │   └── api/                    # API service layer
│   └── public/                     # Static assets
├── employee-monitor-app/           # Admin frontend
│   ├── src/
│   │   ├── components/             # UI components
│   │   ├── pages/                  # Page components
│   │   ├── types/                  # TypeScript definitions
│   │   └── api/                    # API integration
│   └── public/                     # Static assets
├── backend/                        # NestJS API server
│   ├── src/
│   │   ├── auth/                   # Authentication module
│   │   ├── attendances/            # Attendance management
│   │   ├── employees/              # Employee management
│   │   ├── attendance-shifts/     # Shift management
│   │   └── common/                 # Shared utilities
│   ├── uploads/                    # File storage
│   └── test/                       # Test files
├── LICENSE                         # MIT License
└── README.md                       # This file
```

## 🚀 Installation

### Prerequisites

- **Node.js**: v16.0.0 or higher
- **npm**: v7.0.0 or higher (or yarn v1.22.0+)
- **MySQL**: v5.7 or higher
- **Git**: For version control

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/absent-wfh-app.git
   cd absent-wfh-app
   ```

2. **Install dependencies**
   ```bash
   # Backend dependencies
   cd backend && npm install
   
   # Frontend dependencies
   cd ../attendance-app && npm install
   cd ../employee-monitor-app && npm install
   ```

3. **Environment Configuration**
   ```bash
   # Backend environment
   cd backend
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Database Setup**
   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE attendance_wfh_app;
   
   # The application will auto-sync schema on startup
   ```

5. **Start the applications**
   ```bash
   # Terminal 1: Backend server
   cd backend && npm run start:dev
   
   # Terminal 2: Employee app
   cd attendance-app && npm start
   
   # Terminal 3: Admin app
   cd employee-monitor-app && npm start
   ```

## � Usage

### For Employees

1. **Login**: Use credentials provided by your administrator
2. **Clock In**: Select "Clock In" → Verify location → Take photo → Submit
3. **Clock Out**: Select "Clock Out" → Verify location → Take photo → Submit
4. **View History**: Access personal attendance records and statistics

### For Administrators

1. **Login**: Use admin credentials
2. **Dashboard**: Monitor real-time attendance across all employees
3. **Employee Management**: Add/edit employees and manage profiles
4. **Shift Management**: Create shifts and assign to employees
5. **Reports**: View detailed attendance analytics and export data

## 📚 API Documentation

### Base URL
```
Development: http://localhost:3000
Production: https://your-domain.com/api
```

### Authentication
All protected endpoints require a JWT token in the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

### Key Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration

#### Employees
- `GET /employees` - List all employees
- `POST /employees` - Create new employee
- `PUT /employees/:id` - Update employee
- `DELETE /employees/:id` - Delete employee

#### Attendances
- `GET /attendances` - Get attendance records (with pagination)
- `POST /attendances` - Create attendance record
- `GET /attendances/my` - Get current user's attendances
- `POST /attendances/checkout` - Check out from shift

#### Shifts
- `GET /attendance-shifts` - List all shifts
- `POST /attendance-shifts` - Create new shift
- `POST /attendance-shifts/assign` - Assign employees to shift

### Response Format

```json
{
  "success": true,
  "data": {...},
  "message": "Operation successful"
}
```

## ⚙️ Configuration

### Environment Variables

#### Backend (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=attendance_wfh_app

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# Server
PORT=3000
NODE_ENV=development
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:3000
```

### Database Schema

The application uses TypeORM with automatic synchronization. Key entities:

- **Users**: Authentication and user management
- **Employees**: Employee profiles and information
- **Attendances**: Attendance records with metadata
- **AttendanceShifts**: Shift definitions and schedules
- **ShiftAttendanceEmployees**: Many-to-many relationship

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write unit tests for new features
- Update documentation for API changes
- Use conventional commit messages
- Ensure code passes ESLint checks

## � License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- 📧 Email: support@your-domain.com
- 📖 Documentation: [Project Wiki](https://github.com/your-username/absent-wfh-app/wiki)
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/absent-wfh-app/issues)

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - Frontend framework
- [NestJS](https://nestjs.com/) - Backend framework
- [TypeORM](https://typeorm.io/) - Database ORM
- [Leaflet](https://leafletjs.com/) - Interactive maps
- [Tailwind CSS](https://tailwindcss.com/) - Styling framework

---

**Built with ❤️ for remote teams worldwide**
