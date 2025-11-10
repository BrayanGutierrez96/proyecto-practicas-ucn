export default{
    PORT: process.env.PORT || 3000,
    DB_USER: process.env.DB_USER || 'default_user',
    DB_PASSWORD: process.env.DB_PASSWORD || 'default_password',
    DB_URL: process.env.DB_URL || 'http://localhost:5000/'
}