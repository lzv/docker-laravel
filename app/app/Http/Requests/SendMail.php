<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SendMail extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'check1' => $this->boolean('check1'),
            'bot_check' => $this->boolean('bot_check'),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            "check1" => ['boolean', 'accepted'],
            "bot_check" => ['boolean', 'declined'],
            "message" => ['required', 'string', 'max:1000', 'min:10'],
        ];
    }

    public function attributes(): array
    {
        return [
            'message' => __('Сообщение'),
        ];
    }

    public function messages(): array
    {
        return [
            'message.required' => __('Сообщение не может быть пустым.'),
            'check1.accepted' => __('Пожалуйста, отметьте галочку, что вы не робот.'),
            'bot_check.declined' => __('Извините, роботам нельзя отправлять сообщения.'),
        ];
    }
}
