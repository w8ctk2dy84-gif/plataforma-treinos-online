// Inicializar Supabase
// Este arquivo conecta seu site ao banco de dados Supabase

const SUPABASE_URL = 'https://exvjyjkhhsdmwknbxggw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_71fkjOCo9Zi2yM-2utl8yg_Ur1pGno5';

// Criar cliente Supabase
class SupabaseClient {
    constructor(url, anonKey) {
        this.url = url;
        this.anonKey = anonKey;
        this.authToken = null;
    }

    // Buscar dados de uma tabela
    async fetchData(table, filters = {}) {
        try {
            let url = `${this.url}/rest/v1/${table}?select=*`;

            // Adicionar filtros se existirem
            Object.keys(filters).forEach(key => {
                url += `&${key}=eq.${filters[key]}`;
            });

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'apikey': this.anonKey,
                    'Authorization': `Bearer ${this.anonKey}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Erro ao buscar dados: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro em fetchData:', error);
            return null;
        }
    }

    // Inserir dados em uma tabela
    async insertData(table, data) {
        try {
            const response = await fetch(`${this.url}/rest/v1/${table}`, {
                method: 'POST',
                headers: {
                    'apikey': this.anonKey,
                    'Authorization': `Bearer ${this.anonKey}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`Erro ao inserir dados: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro em insertData:', error);
            return null;
        }
    }

    // Atualizar dados em uma tabela
    async updateData(table, id, data) {
        try {
            const response = await fetch(`${this.url}/rest/v1/${table}?id=eq.${id}`, {
                method: 'PATCH',
                headers: {
                    'apikey': this.anonKey,
                    'Authorization': `Bearer ${this.anonKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`Erro ao atualizar dados: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Erro em updateData:', error);
            return null;
        }
    }

    // Deletar dados de uma tabela
    async deleteData(table, id) {
        try {
            const response = await fetch(`${this.url}/rest/v1/${table}?id=eq.${id}`, {
                method: 'DELETE',
                headers: {
                    'apikey': this.anonKey,
                    'Authorization': `Bearer ${this.anonKey}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Erro ao deletar dados: ${response.statusText}`);
            }

            return true;
        } catch (error) {
            console.error('Erro em deleteData:', error);
            return false;
        }
    }

    // Função de autenticação (login)
    async signUp(email, password, userData) {
        try {
            const response = await fetch(`${this.url}/auth/v1/signup`, {
                method: 'POST',
                headers: {
                    'apikey': this.anonKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    user_metadata: userData
                })
            });

            if (!response.ok) {
                throw new Error(`Erro ao registrar: ${response.statusText}`);
            }

            const data = await response.json();
            this.authToken = data.session?.access_token;
            return data;
        } catch (error) {
            console.error('Erro em signUp:', error);
            return null;
        }
    }

    // Função de login
    async signIn(email, password) {
        try {
            const response = await fetch(`${this.url}/auth/v1/token?grant_type=password`, {
                method: 'POST',
                headers: {
                    'apikey': this.anonKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            if (!response.ok) {
                throw new Error(`Erro ao fazer login: ${response.statusText}`);
            }

            const data = await response.json();
            this.authToken = data.access_token;
            return data;
        } catch (error) {
            console.error('Erro em signIn:', error);
            return null;
        }
    }

    // Logout
    signOut() {
        this.authToken = null;
        localStorage.removeItem('userToken');
    }
}

// Instanciar cliente Supabase global
const supabase = new SupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Exportar para uso em outros arquivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = supabase;
}
