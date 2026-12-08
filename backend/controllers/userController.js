import userModel from '../models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { timingSafeEqual } from 'node:crypto';

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images/');  // A fájlok a public/images mappába kerüljenek
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname); // A fájl neve az aktuális timestamp + eredeti fájlnév lesz
    }
});

const upload = multer({ storage: storage });

function runSingleUpload(req, res, fieldName) {
    return new Promise((resolve, reject) => {
        upload.single(fieldName)(req, res, (err) => {
            if (err) {
                return reject(err);
            }
            resolve(req.file || null);
        });
    });
}

function compareLegacyPassword(password, storedPassword) {
    const provided = Buffer.from(password);
    const stored = Buffer.from(storedPassword);
    return provided.length === stored.length && timingSafeEqual(provided, stored);
}

const UserController = {
    // Összes felhasználó lekérése
    async getAll(req, res) {
        try {
            const users = await userModel.getAll(); 
            res.json(users);
        } catch (error) {
            console.error('Error fetching users:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    // Felhasználó lekérése ID alapján
    async getById(req, res) {
        const { id } = req.params;
        try {
            const user = await userModel.getById(id);
            if (user) {
                res.json(user);
            } else {
                res.status(404).json({ error: 'Nincs ilyen felhasználó' });
            }
        } catch (error) {
            console.error('Error fetching user:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    // Profil lekérése
    async getProfile(req, res) {
        const userId = req.user.id; // A middleware által hozzáadott user objektum
        try {
            const user = await userModel.getById(userId);
            if (user) {
                const { password, ...userWithoutPassword } = user; // Jelszó eltávolítása a válaszból
                res.json(userWithoutPassword);
            } else {
                res.status(404).json({ error: 'Nincs ilyen felhasználó' });
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    // Felhasználó Frissítése ID alapján
    async update(req, res) {
        const id = req.user.id; // A felhasználó ID-je a tokenből származik
        const { email, password, name, phone } = req.body;
        const profileimage = req.file ? req.file.filename : null; // Ha van feltöltött fájl, akkor a fájl neve, különben null        
        try{
            const updateData = {
                ...(email !== undefined && { email }),
                ...(password !== undefined && password !== '' && { password: await bcrypt.hash(password, 10) }),
                ...(name !== undefined && { name }),
                ...(phone !== undefined && { phone }),
                ...(req.file && { profileimage })
            };
            const isUpdate = await userModel.update(id, updateData);
            if (isUpdate) {
                res.json({ message: 'Felhasználó frissítve' });
            } else {
                res.status(404).json({ error: 'Nincs ilyen felhasználó' });
            }
        } catch (error) {
            console.error('Error updating user:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },


    // Új felhasználó hozzáadása
    async create(req, res) {
        const { email, password, name, phone } = req.body;
        const profileimage = req.file ? req.file.filename : null;
        if (!email || !password || !name ) {
            return res.status(400).json({ error: 'Hiányzó mezők' });
        }
        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = await userModel.create({ email, password: hashedPassword, name, phone, profileimage });
            res.status(201).json({
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                phone: newUser.phone,
                profileimage: newUser.profileimage
            });
        } catch (error) {
            if(error.code === 'ER_DUP_ENTRY') {
                res.status(400).json({ error: 'Ez az email cím már létezik' });
                return;
            }
            console.error('Error creating user:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    // Login
    async login(req, res) {
        const { email, password } = req.body ?? {};
        if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
            return res.status(400).json({ error: 'Email és jelszó megadása kötelező' });
        }

        try {
            const user = await userModel.getByEmail(email);
            if (!user) {
                res.status(404).json({ error: 'Nincs ilyen felhasználó' });
                return;
            }
            const hasBcryptHash = /^\$2[aby]\$\d{2}\$/.test(user.password);
            const isMatch = hasBcryptHash
                ? await bcrypt.compare(password, user.password)
                : compareLegacyPassword(password, user.password);
            if (!isMatch) {
                res.status(401).json({ error: 'Hibás jelszó' });
                return;
            }
            if (!hasBcryptHash) {
                await userModel.updatePassword(user.id, await bcrypt.hash(password, 10));
            }
            await userModel.updateLastLogin(user.id); // lastlogin frissítése

            const accessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '10m' });
            const refreshToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true, // Csak a szerver férhet hozzá, nem a kliens oldali JavaScript
                secure: false, // Csak HTTPS-en keresztül küldhető
              //  sameSite: 'strict', // CSRF elleni védelem (Cross-Site Request Forgery)
                sameSite: 'lax', // A cookie-t a böngésző minden kérésekor elküldi, de a harmadik fél oldalakról érkező kérések esetén nem
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 nap
            });

            res.cookie('accessToken', accessToken, {
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                maxAge: 10 * 60 * 1000 // 10 perc
            });

            res.json({ message: 'Sikeres bejelentkezés'});
        } catch (error) {
            console.error('Error during login:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    async refreshToken(req, res) {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({ error: 'Nincs frissítő token' }); //401 Unauthorized
        }
        
        jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, user) => {
            if (err) {
                return res.status(401).json({ error: 'Érvénytelen frissítő token' }); //401 Unauthorized
            }
          const newAccessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '10m' });

          res.cookie('accessToken', newAccessToken, {
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                maxAge: 10 * 60 * 1000 // 10 perc
            });
          res.json({ message: 'Sikeres token frissítés' });
        });
    },
    async logout(req, res) {
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax'
        });
        res.clearCookie('accessToken', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax'
        });
        res.json({ message: 'Sikeres kijelentkezés' });
    },

    async test(req, res) {
        res.json({ message: 'Test endpoint is working!' });
    }
}

export default UserController;