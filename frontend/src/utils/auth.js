export const getUserRoles = () => {

    const token = localStorage.getItem("token");

    if (!token) return [];

    try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        return decoded.roles || [];
    } catch {
        return [];
    }
};