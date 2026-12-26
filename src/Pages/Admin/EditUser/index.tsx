import React, { useEffect, useRef, useState, FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { isEmail, isMongoId } from 'validator';
import { toast } from 'react-toastify';
import { get } from 'lodash';
import { Button, Container, Conteudo, Form } from './styled';
import Loading from '../../../Components/Loading';
import * as actions from '../../../store/modules/auth/actions';
import { AppDispatch } from '../../../store';
import API_URL from '../../../services/axios';

type Status = 'loading' | 'ready' | 'saving' | 'notFound' | 'error';

const EditUser: React.FC = () => {
    const { id = '' } = useParams();
    const [status, setStatus] = useState<Status>('loading');
    const [nome, setNome] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [login, setLogin] = useState<string>('');
    const [permission, setPermission] = useState<string>('');
    const screen = useRef(new AbortController());
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        const controller = new AbortController();
        screen.current = controller;

        async function getUser() {
            if (!isMongoId(id)) {
                setStatus('notFound');
                return;
            }

            setStatus('loading');
            try {
                const { data } = await API_URL.get(`/admin/user/${id}`, { signal: controller.signal });
                if (controller.signal.aborted) return;

                if (!data) {
                    setStatus('notFound');
                    return;
                }

                setNome(data.nome);
                setEmail(data.email);
                setLogin(data.login);
                setPermission(data.permission);
                setStatus('ready');
            } catch (err) {
                if (controller.signal.aborted) return;

                setStatus('error');

                if (get(err, 'response.status') === 401) {
                    toast.error('Você precisa fazer login');
                    dispatch(actions.loginFailure({ error: 'Unauthorized' }));
                }
            }
        }

        getUser();

        return () => controller.abort();
    }, [id, dispatch]);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (status === 'saving') return;

        const user = { nome: nome.trim(), email: email.trim(), login: login.trim(), permission };
        let formErrors = false;

        if (user.nome.length < 3 || user.nome.length > 255) {
            formErrors = true;
            toast.error('Nome precisa ter entre 3 e 255 caracteres');
        }

        if (!isEmail(user.email)) {
            formErrors = true;
            toast.error('E-mail inválido');
        }

        if (user.login.length < 3 || user.login.length > 20) {
            formErrors = true;
            toast.error('Login precisa ter entre 3 e 20 caracteres');
        }

        if (formErrors) return;

        const { signal } = screen.current;

        setStatus('saving');
        try {
            await API_URL.put(`/admin/user/edit/${id}`, user);
            toast.success('Usuário atualizado com sucesso');
            if (!signal.aborted) navigate('/admin/users');
        } catch (err) {
            const responseStatus = get(err, 'response.status');

            if (!signal.aborted) setStatus(responseStatus === 404 ? 'notFound' : 'ready');

            if (responseStatus === 404) {
                toast.error('Usuário não encontrado');
                return;
            }

            if (responseStatus === 401) {
                toast.error('Você precisa fazer login');
                dispatch(actions.loginFailure({ error: 'Unauthorized' }));
                return;
            }

            toast.error('Não foi possível salvar. Confira se o e-mail e o login já são de outro usuário e tente novamente.');
        }
    }

    return (
        <Container>
            <Loading isLoading={['loading', 'saving'].includes(status)} />

            <Conteudo>
                {status === 'notFound' && <h1>Usuário não encontrado</h1>}

                {status === 'error' && (
                    <>
                        <h1>Não foi possível carregar o usuário</h1>
                        <Button type="button" onClick={() => navigate(0)}>
                            Tentar novamente
                        </Button>
                    </>
                )}

                {['loading', 'ready', 'saving'].includes(status) && <h1>Editar usuário</h1>}

                {['ready', 'saving'].includes(status) && (
                    <Form onSubmit={handleSubmit} noValidate>
                        <label htmlFor="nome">
                            Nome
                            <input id="nome" type="text" value={nome} onChange={(e) => setNome(e.target.value)} />
                        </label>
                        <label htmlFor="email">
                            E-mail
                            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </label>
                        <label htmlFor="login">
                            Login
                            <input id="login" type="text" value={login} onChange={(e) => setLogin(e.target.value)} />
                        </label>
                        <label htmlFor="permission">
                            Permissão
                            <select id="permission" value={permission} onChange={(e) => setPermission(e.target.value)}>
                                <option value="user">Usuário</option>
                                <option value="admin">Administrador</option>
                            </select>
                        </label>
                        <Button type="submit">Salvar alterações</Button>
                    </Form>
                )}

                <Link to="/admin/users">Voltar para a lista de usuários</Link>
            </Conteudo>
        </Container>
    );
};

export default EditUser;
