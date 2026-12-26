import styled from 'styled-components';
import * as Profile from '../../Profile/EditAndDeleteProfile/styled';

export const Container = styled(Profile.Container)`
    margin: 60px auto;
    padding: 0 16px;
`;

export const Conteudo = styled(Profile.Conteudo)`
    width: 100%;
    max-width: 640px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    text-align: center;

    a {
        padding: 10px;
        font-size: 1.2rem;
        font-weight: bold;
        color: #2b00a3;
    }

    a:focus-visible,
    button:focus-visible {
        outline: 3px solid #2b00a3;
        outline-offset: 2px;
    }
`;

export const Form = styled(Profile.Form)`
    width: 100%;
    max-width: 420px;

    label {
        width: 100%;
        text-align: left;
    }

    input,
    select {
        width: 100%;
        padding: 10px 15px;
        border-radius: 15px;
        font-size: 1.2rem;
        color: #000000;
        background-color: #ffffff;
        border: 0.5px solid #000000bd;

        &:focus {
            outline: 3px solid #2b00a3;
        }
    }
`;

export const Button = styled(Profile.Button)`
    max-width: 100%;
    color: #000000;
    background-color: #ffffff;

    &:hover {
        color: #ffffff;
        background-color: #2b00a3;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`;
